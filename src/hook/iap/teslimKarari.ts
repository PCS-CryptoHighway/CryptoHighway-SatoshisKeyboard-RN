/**
 * TESLİM KARARI — sunucunun cevabından "Play işlemini bitir mi, bırak mı"
 * hükmü. Saf fonksiyon; React, Play, ağ yok — jest ile ölçülür.
 *
 * iOS ikizi: `IOS/CryptoHighway/Service/IAPManager.swift › handleIncoming`
 * (+ `APIClient.swift › PurchaseOwnershipConflict`). Aynı tablo, aynı
 * kodlar; bir tarafta değişen öbüründe de değişir.
 *
 * Sunucu sözleşmesi (`Server/src/features/purchase/purchase.service.ts`,
 * `subscription-purchase.service.ts`, `subscription-restore.service.ts`;
 * salt okundu 2026-09-28):
 *
 * | Sunucu                                   | Karar        | Play'de ne olur                         |
 * |------------------------------------------|--------------|-----------------------------------------|
 * | 200 `delivered:true`                     | BİTİR        | consume/acknowledge, tören hak edilir   |
 * | 200 `delivered:false` (idempotent/iade)  | BİTİR, tören YOK | kuyruktan çıkar, yeniden teslim yok |
 * | 409 sahiplik kodu (aşağıdaki küme)       | BIRAK        | doğru hesapla girince Play yine verir   |
 * | 409 başka (abonelik zaten var)           | BİTİR, tören YOK | sonsuz yeniden teslim durur         |
 * | 410 `PRODUCT_NOT_DELIVERABLE`            | BIRAK        | katalog düzelince aynı kuyruk teslim eder |
 * | 503 `*_VALIDATION_UNAVAILABLE`           | BIRAK        | sunucu `PurchaseIncident` açtı, iş yeniden sorar |
 * | 400 `*_VALIDATION_ERROR`                 | BIRAK        | kalıcı hüküm; bitirilmeyen alım Play'de 3 günde iade olur — para geri döner, hak uydurulmaz |
 * | ağ / 5xx / bilinmeyen                    | BIRAK        | sonraki açılışta `getAvailablePurchases` yeniden dener |
 *
 * ⚠ Bitirilmeyen bir Android alımı Google tarafından 3 gün içinde iade
 * edilir. Bu yüzden BIRAK yalnız "haklı olarak vermedik" ya da "sonra
 * vereceğiz" hâllerinde doğrudur; teslim edilen her şey BİTİRİLİR.
 */

/** Sunucunun `code` alanı — sahiplik çakışması. iOS `PurchaseOwnershipConflict.codes` ile aynı küme. */
export const SAHIPLIK_CAKISMASI_KODLARI: ReadonlySet<string> = new Set([
  'SUBSCRIPTION_OWNED_BY_OTHER_ACCOUNT', // subscription-purchase.service.ts
  'RESTORE_OWNERSHIP_MISMATCH', // subscription-restore.service.ts
  'TRANSACTION_ALREADY_CLAIMED', // purchase.service.ts (userId uyuşmazlığı)
]);

/**
 * Sunucunun "makbuz geçersiz" hükmü — KALICI. Genel şema hatası
 * `VALIDATION_ERROR` bu kümede DEĞİLDİR: o "isteğin biçimi bozuk" der,
 * makbuz hakkında hüküm vermez (grep `src/features/{purchase,subscription}`, 2026-09-28).
 */
export const MAKBUZ_REDDI_KODLARI: ReadonlySet<string> = new Set([
  'PURCHASE_VALIDATION_ERROR',
  'SUBSCRIPTION_PURCHASE_VALIDATION_ERROR',
  'SUBSCRIPTION_RESTORE_VALIDATION_ERROR',
]);

export type SunucuCevabi =
  | { ok: true; delivered: boolean }
  | { ok: false; status?: number; code?: string };

export type TeslimKarari =
  /** Sunucu verdi → Play işlemi bitirilir, tören oynar. */
  | { bitir: true; toren: true; akibet: 'delivered' }
  /** Zaten verilmişti / geri alınmıştı → bitirilir, tören OYNAMAZ. */
  | { bitir: true; toren: false; akibet: 'alreadyProcessed' }
  /** İşlem başka hesabın → bitirilmez; oyuncuya "başka hesapta" denir. */
  | { bitir: false; akibet: 'ownedByAnother' }
  /** Sunucu şimdi veremedi ama verecek → bitirilmez; "kuyrukta" denir. */
  | { bitir: false; akibet: 'queued'; neden: 'notDeliverable' | 'validationUnavailable' | 'unreachable' }
  /** Sunucu makbuzu tanımadı → bitirilmez; Play iade eder. */
  | { bitir: false; akibet: 'rejected' };

export function teslimKarari(cevap: SunucuCevabi): TeslimKarari {
  if (cevap.ok) {
    return cevap.delivered
      ? { bitir: true, toren: true, akibet: 'delivered' }
      : { bitir: true, toren: false, akibet: 'alreadyProcessed' };
  }
  const { status, code } = cevap;
  if (code && SAHIPLIK_CAKISMASI_KODLARI.has(code)) {
    return { bitir: false, akibet: 'ownedByAnother' };
  }
  if (status === 409) {
    return { bitir: true, toren: false, akibet: 'alreadyProcessed' };
  }
  if (status === 410) {
    return { bitir: false, akibet: 'queued', neden: 'notDeliverable' };
  }
  if (status === 503) {
    return { bitir: false, akibet: 'queued', neden: 'validationUnavailable' };
  }
  if (status === 400 && code && MAKBUZ_REDDI_KODLARI.has(code)) {
    return { bitir: false, akibet: 'rejected' };
  }
  // Ağ (status yok), 5xx, 401/404 ve tanımadığımız her şey: hüküm yok,
  // kuyrukta yaşar. 4xx'i "reddedildi" saymak yalan olurdu — sunucu
  // "makbuz geçersiz" DEMEDİ.
  return { bitir: false, akibet: 'queued', neden: 'unreachable' };
}

/**
 * `ApiError` benzeri bir nesneden (`{status, code}`) `SunucuCevabi` üretir.
 * `toAppError` sonrası da `status`/`code` korunur; ikisi de yoksa ağ sayılır.
 */
export function hatadanCevap(error: unknown): SunucuCevabi {
  const e = (error ?? {}) as {
    status?: unknown;
    code?: unknown;
    backendCode?: unknown;
    original?: { code?: unknown };
  };
  const status = typeof e.status === 'number' ? e.status : undefined;
  // `toAppError` sunucu kodunu kendi `AppErrorCode`una ezer; ham kod
  // `backendCode`ta (her build) ve `original.code`ta (yalnız __DEV__) durur.
  const ham =
    typeof e.backendCode === 'string'
      ? e.backendCode
      : typeof e.original?.code === 'string'
      ? e.original.code
      : undefined;
  const code = typeof e.code === 'string' ? e.code : undefined;
  return { ok: false, status, code: ham ?? code };
}

/**
 * Android'de tek seferlik ürün Play tarafında CONSUME edilir — sunucu da
 * teslimden sonra `purchases.products.consume` çağırır (GOOGLE adaptörü,
 * ITEM/TOPUP/PACK ayrımı yapmaz). İstemci aynı hükmü verir: tek seferlik
 * → consumable, abonelik → acknowledge. İki taraf aynı işi yapınca Google
 * "ITEM_NOT_OWNED" döner; o hata `finishBitmisSayilir` ile başarı sayılır.
 */
export function tuketilebilirMi(tip: 'ITEM' | 'TOPUP' | 'PACK' | 'SUBS'): boolean {
  return tip !== 'SUBS';
}

/**
 * Play'in "bu işlem zaten bitmiş / artık sende değil" hataları: sunucu
 * bizden önce consume etmiş ya da önceki seans acknowledge etmiş demektir.
 * Bitirilmiş sayılır; tekrar denenmez.
 */
export function finishBitmisSayilir(error: unknown): boolean {
  const e = (error ?? {}) as { code?: unknown; message?: unknown; responseCode?: unknown };
  const code = String(e.code ?? '');
  const msg = String(e.message ?? '').toLowerCase();
  return (
    code === 'item-not-owned' ||
    code === 'E_ITEM_NOT_OWNED' ||
    e.responseCode === 8 || // BillingResponseCode.ITEM_NOT_OWNED
    msg.includes('not owned') ||
    msg.includes('already consumed') ||
    msg.includes('already acknowledged')
  );
}
