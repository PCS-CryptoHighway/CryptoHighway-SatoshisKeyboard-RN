import { Alert } from 'react-native';
import {
  purchaseUpdatedListener,
  purchaseErrorListener,
  finishTransaction,
  getAvailablePurchases,
} from 'react-native-iap';
import type { Purchase, PurchaseError } from 'react-native-iap';
import i18n from 'i18next';
import { getAuth } from '@react-native-firebase/auth';
import { createUILogger } from '../../utils/logger';
import { fx } from '../../sk/fx/fx';
import { teslimKarari, hatadanCevap, tuketilebilirMi, finishBitmisSayilir } from './teslimKarari';
import type { TeslimKarari } from './teslimKarari';
import { rotaBul } from './grantRoutes';
import type {
  BackendItem,
  IAPOutcome,
  PurchaseBody,
  PurchaseMutationFn,
} from './useIAPController';

const logger = createUILogger('Service:IAPHub');

/**
 * ÖDEME MERKEZİ — uygulama genelinde TEK satın alma dinleyicisi (PLAY-PARA,
 * 2026-10-01; RN A-16 bulgu 1 + A-19 bulgu 4).
 *
 * Neden: `react-native-iap` 14.5'te her `useIAP` örneği KENDİ yerel
 * dinleyicisini kurar ve olayı kendi `onPurchaseSuccess`ine iletir
 * (`node_modules/react-native-iap/src/hooks/useIAP.ts:347-425`). Kervan,
 * mağaza sekmeleri, sezon paket rafı ve abonelik kancası aynı anda bağlıyken
 * tek bir Play alımı her örnekte AYRI işleniyordu: çift `POST /purchases`,
 * çift `finishTransaction`, üst üste uyarı; abonelik alımı da tek seferlik
 * kancaya düşüp ürün dizesiyle `ITEM` diye sunucuya gidiyordu. Ayrıca
 * kütüphane bağlantıda `availablePurchases`ı DOLDURMAZ ⇒ yarım kalan alım
 * açılışta hiç teslim edilmiyordu.
 *
 * Kural:
 *  - Yerel olayı YALNIZ bu modül dinler (bir kez kurulur, uygulama boyunca
 *    kalır). Kancalar `useIAP`a dinleyici VERMEZ; buraya kayıt olur.
 *  - Her alım TEK işleyiciye gider: abonelik planı → abonelik yolu; gerisi →
 *    tek seferlik yol. `purchaseToken` kümesi modül düzeyindedir.
 *  - Oyuncuya uyarı BİR kez söylenir; akıbet bütün kayıtlara yayılır.
 *  - Bağlanınca `getAvailablePurchases()` — Play'de onaylanmamış tek seferlik
 *    alım aynı idempotent yoldan teslim edilir; oturum başına bir kez
 *    (başarısızsa sonraki bağlantı yeniden dener).
 */

export type TekSeferlikKayit = {
  backendItems: () => BackendItem[];
  packProductIds: () => string[];
  onBackendPurchase: () => PurchaseMutationFn;
  onOutcome?: (outcome: IAPOutcome) => void;
  /** Bu ürün için bekleme göstergesi kapanır (`null` = hepsi). */
  islemBitti: (productId: string | null) => void;
};

export type AbonelikKayit = {
  /** Bu kancanın bildiği plan ürünlerinin Google kimlikleri. */
  planUrunleri: () => ReadonlySet<string>;
  /** Abonelik alımını sunucuya götürür, bitirir, oyuncuya söyler. */
  alimiIsle: (purchase: Purchase) => Promise<void>;
  /** Abonelik değişti: kayıtlı her abonelik kancası durumunu tazeler. */
  yenile: () => void;
  islemBitti: () => void;
};

type Kaynak = 'listener' | 'recovery';

const tekSeferlikler = new Map<number, TekSeferlikKayit>();
const abonelikler = new Map<number, AbonelikKayit>();
let siradakiKimlik = 1;
/** Satın almayı BAŞLATAN kayıt (sunucu çağrısı onun fonksiyonuyla yapılır). */
const istekSahibi = new Map<string, number>();

const isleniyor = new Set<string>();
const bitti = new Set<string>();

let dinleyiciKuruldu = false;
/** Açılış kurtarması kullanıcı başına bir kez (oturum değişirse yeni kullanıcı için yeniden). */
const kurtarilanKullanicilar = new Set<string>();
let kurtarmaKosuyor = false;
let abonelikTaramasi: 'yok' | 'alindi' = 'yok';

const t = (anahtar: string) => i18n.t(anahtar);

function abonelikUrunuMu(productId: string): boolean {
  for (const k of abonelikler.values()) if (k.planUrunleri().has(productId)) return true;
  return false;
}

/** Tek seferlik gövde: kayıtlı katalogların birleşimi → rota defteri → ürün dizesi. */
async function govdeyiKur(productId: string, receipt: string): Promise<PurchaseBody | null> {
  for (const k of tekSeferlikler.values()) {
    const matched = k.backendItems().find(i => i.googleProductId === productId);
    if (matched) {
      return matched.currency
        ? { provider: 'GOOGLE', type: 'TOPUP', topupId: matched.id, receipt }
        : { provider: 'GOOGLE', type: 'ITEM', caravanItemId: matched.id, receipt };
    }
  }
  for (const k of tekSeferlikler.values()) {
    if (k.packProductIds().includes(productId)) {
      return { provider: 'GOOGLE', type: 'PACK', packProductId: productId, receipt };
    }
  }
  // Katalog yüklenmemiş / ürün listeden düşmüş / hiçbir kanca bağlı değil:
  // satın alma anında yazılan rota (iOS `grantRoutes` ikizi).
  const rota = await rotaBul(productId);
  if (rota?.type === 'SUBS') return null;
  if (rota?.type === 'PACK') {
    return { provider: 'GOOGLE', type: 'PACK', packProductId: productId, receipt };
  }
  if (rota?.type === 'TOPUP') {
    return { provider: 'GOOGLE', type: 'TOPUP', topupId: rota.backendId, receipt };
  }
  if (rota?.type === 'ITEM') {
    return { provider: 'GOOGLE', type: 'ITEM', caravanItemId: rota.backendId, receipt };
  }
  // Son çare: ürün DİZESİ ile ITEM — sunucu bunu CaravanItem ya da TopUp
  // olarak KENDİ çözer (purchase.service.ts T0-5 + BUG-AVI 1). Paket
  // dizesini çözemez → 404 → kuyrukta kalır, sonraki açılış dener.
  return { provider: 'GOOGLE', type: 'ITEM', caravanItemId: productId, receipt };
}

/** Sunucu çağrısı: başlatan kayıt › ürünü bilen kayıt › ilk kayıt › servis. */
function sunucuCagrisi(productId: string): PurchaseMutationFn {
  const sahip = istekSahibi.get(productId);
  const sahipKayit = sahip !== undefined ? tekSeferlikler.get(sahip) : undefined;
  if (sahipKayit) return sahipKayit.onBackendPurchase();
  for (const k of tekSeferlikler.values()) {
    if (
      k.packProductIds().includes(productId) ||
      k.backendItems().some(i => i.googleProductId === productId)
    ) {
      return k.onBackendPurchase();
    }
  }
  const ilk = tekSeferlikler.values().next().value as TekSeferlikKayit | undefined;
  if (ilk) return ilk.onBackendPurchase();
  // Hiçbir kanca bağlı değil (açılış kurtarması): servis doğrudan.
  return body => require('../../services/caravan/caravan.service').purchase(body);
}

function akibetiYay(outcome: IAPOutcome) {
  for (const k of tekSeferlikler.values()) {
    try {
      k.onOutcome?.(outcome);
    } catch (e) {
      logger.warn('onOutcome threw', e);
    }
  }
}

function hepsiBitti(productId: string | null) {
  for (const k of tekSeferlikler.values()) k.islemBitti(productId);
}

function akibetiSoyle(karar: TeslimKarari) {
  switch (karar.akibet) {
    case 'delivered':
      fx.eylem('win', 'success'); // iOS PurchaseScreen teslim: playEnhanced(.win, haptic: .successPop)
      Alert.alert(t('iap.success.title'), t('iap.success.body'));
      break;
    case 'alreadyProcessed':
      Alert.alert(t('iap.alreadyYours.title'), t('iap.alreadyYours.body'));
      break;
    case 'reversed':
      fx.his('uyari'); // iOS: HapticManager.fire(.warning)
      Alert.alert(t('iap.reversed.title'), t('iap.reversed.body'));
      break;
    case 'alreadyOwned':
      fx.his('uyari'); // iOS: HapticManager.fire(.warning)
      Alert.alert(t('iap.alreadyOwnedRefund.title'), t('iap.alreadyOwnedRefund.body'));
      break;
    case 'ownedByAnother':
      Alert.alert(t('iap.ownedElsewhere.title'), t('iap.ownedElsewhere.body'));
      break;
    case 'queued':
      Alert.alert(t('iap.paidQueued.title'), t('iap.paidQueued.body'));
      break;
    case 'rejected':
      fx.eylem('error', 'uyari'); // iOS: satın alma hatası playEnhanced(.error, haptic: .warning)
      Alert.alert(t('iap.rejected.title'), t('iap.rejected.body'));
      break;
  }
}

/** Tek seferlik tek işlem: durum süz → gövde kur → sunucu → hüküm → (bitir). */
async function tekSeferlikTeslimEt(purchase: Purchase, kaynak: Kaynak): Promise<void> {
  const productId = purchase.productId;
  const receipt = purchase.purchaseToken ?? '';
  if (!receipt) {
    logger.warn('No purchaseToken on purchase', { productId, kaynak });
    if (kaynak === 'listener') hepsiBitti(productId);
    return;
  }
  if (purchase.purchaseState === 'pending') {
    // Play ödemeyi bekletiyor (nakit / banka). Sunucuya gitmez; Play
    // tamamlayınca olay yeniden gelir. Oyuncuya dürüstçe söylenir.
    logger.info('Purchase pending at Play', { productId });
    if (kaynak === 'listener') {
      hepsiBitti(productId);
      akibetiYay({ kind: 'pending', productId });
      Alert.alert(t('iap.pending.title'), t('iap.pending.body'));
    }
    return;
  }
  if (purchase.purchaseState !== 'purchased' && purchase.purchaseState !== 'restored') {
    logger.warn('Purchase in non-deliverable state', { productId, state: purchase.purchaseState });
    if (kaynak === 'listener') hepsiBitti(productId);
    return;
  }
  if (isleniyor.has(receipt) || bitti.has(receipt)) return;
  isleniyor.add(receipt);

  try {
    const body = await govdeyiKur(productId, receipt);
    if (!body) return;
    logger.info('Verifying with backend...', { productId, type: body.type, kaynak });

    let karar: TeslimKarari;
    try {
      const sonuc = await sunucuCagrisi(productId)(body);
      karar = teslimKarari({
        ok: true,
        delivered: sonuc?.delivered === true,
        status: sonuc?.status,
        outcome: sonuc?.outcome,
      });
    } catch (error) {
      karar = teslimKarari(hatadanCevap(error));
      logger.warn('Backend did not deliver', { productId, akibet: karar.akibet, error });
    }

    if (karar.bitir) {
      try {
        await finishTransaction({ purchase, isConsumable: tuketilebilirMi(body.type) });
      } catch (finishError) {
        if (!finishBitmisSayilir(finishError)) throw finishError;
        // Sunucu bizden önce consume/acknowledge etti — bitmiş.
        logger.info('finishTransaction: already finished by server', { productId });
      }
      bitti.add(receipt);
      logger.info('Transaction finished', { productId, akibet: karar.akibet });
    } else {
      logger.warn('Transaction LEFT UNFINISHED on purpose', { productId, akibet: karar.akibet });
    }
    akibetiYay({ kind: karar.akibet, productId });
    // Kurtarma yolunda tören yok: oyuncu şu an mağazada olmayabilir; yalnız
    // teslim edildiyse söylenir (iOS `.oneGelis` tostu ikizi, KARAR 19c).
    if (kaynak === 'listener' || karar.akibet === 'delivered') akibetiSoyle(karar);
  } catch (error) {
    logger.error('Delivery pipeline failed', { productId, error });
    if (kaynak === 'listener') Alert.alert(t('iap.error.title'), t('iap.paidQueued.body'));
  } finally {
    isleniyor.delete(receipt);
    if (kaynak === 'listener') {
      hepsiBitti(productId);
      if (istekSahibi.get(productId) !== undefined) istekSahibi.delete(productId);
    }
  }
}

const abonelikIsleniyor = new Set<string>();

async function olayiYonlendir(purchase: Purchase): Promise<void> {
  const productId = purchase.productId;
  const rota = abonelikUrunuMu(productId) ? undefined : await rotaBul(productId);
  const abonelikMi = abonelikUrunuMu(productId) || rota?.type === 'SUBS';
  if (!abonelikMi) {
    await tekSeferlikTeslimEt(purchase, 'listener');
    return;
  }
  const isleyici = abonelikler.values().next().value as AbonelikKayit | undefined;
  if (!isleyici) {
    // Abonelik kancası bağlı değil: alım Play'de bitmemiş kalır; bir sonraki
    // abonelik kancası sessiz taramada teslim eder (tarama hakkı geri verilir).
    logger.warn('Subscription purchase with no subscription handler mounted', { productId });
    abonelikTaramasi = 'yok';
    return;
  }
  const anahtar = purchase.purchaseToken ?? '';
  if (anahtar && abonelikIsleniyor.has(anahtar)) return;
  if (anahtar) abonelikIsleniyor.add(anahtar);
  try {
    await isleyici.alimiIsle(purchase);
  } finally {
    if (anahtar) abonelikIsleniyor.delete(anahtar);
    for (const k of abonelikler.values()) {
      k.islemBitti();
      k.yenile();
    }
  }
}

function hatayiSoyle(error: PurchaseError) {
  logger.warn('Purchase failed callback:', error);
  hepsiBitti(null);
  for (const k of abonelikler.values()) k.islemBitti();
  const code = String(error.code ?? '');
  if (code !== 'user-cancelled' && code !== 'E_USER_CANCELLED') {
    Alert.alert(t('iap.error.title'), error.message || t('iap.error.body'));
  }
}

/** Yerel dinleyiciyi BİR kez kurar; uygulama boyunca kalır. */
export function dinleyiciyiKur(): void {
  if (dinleyiciKuruldu) return;
  dinleyiciKuruldu = true;
  purchaseUpdatedListener((purchase: Purchase) => {
    olayiYonlendir(purchase).catch(e => logger.error('route failed', e));
  });
  purchaseErrorListener((error: PurchaseError) => hatayiSoyle(error));
}

/** Play'de onaylanmamış, teslime hazır tek seferlik alım mı? */
async function bitmemisTekSeferlikMi(p: Purchase): Promise<boolean> {
  if (!p.purchaseToken) return false;
  if (p.purchaseState !== 'purchased' && p.purchaseState !== 'restored') return false;
  const android = p as Purchase & { isAcknowledgedAndroid?: boolean | null; autoRenewingAndroid?: boolean | null };
  // Onaylanmış = bitmiş (sahip olunan paket ya da önceki seansın işi).
  if (android.isAcknowledgedAndroid === true) return false;
  if (android.autoRenewingAndroid === true || abonelikUrunuMu(p.productId)) return false;
  const rota = await rotaBul(p.productId);
  return rota?.type !== 'SUBS';
}

/**
 * AÇILIŞ KURTARMASI — bağlantı kurulunca bir kez. Play'de bitmemiş tek
 * seferlik her alım aynı teslim yolundan geçer (reinstall · çökme · geçici
 * 503 sonrası). Abonelikler burada değil, abonelik kancasının sessiz
 * taramasında (`abonelikTaramasiniUstlen`).
 */
export async function baglandi(): Promise<void> {
  dinleyiciyiKur();
  // Teslim sunucu kimliği ister: oturum yoksa kurtarma beklemede kalır (Play
  // alımı bitmemiş kalır; oturum açılınca kök kanca yeniden çağırır). Misafir
  // (anonim) hesap da teslim alır — parası alınmış ürün daima teslim edilir.
  const uid = getAuth().currentUser?.uid;
  if (!uid || kurtarilanKullanicilar.has(uid) || kurtarmaKosuyor) return;
  kurtarmaKosuyor = true;
  try {
    const alimlar = (await getAvailablePurchases()) ?? [];
    const yarim: Purchase[] = [];
    for (const p of alimlar) if (await bitmemisTekSeferlikMi(p)) yarim.push(p);
    logger.info('Recovery: Play purchases', { all: alimlar.length, unfinished: yarim.length });
    for (const p of yarim) await tekSeferlikTeslimEt(p, 'recovery');
    kurtarilanKullanicilar.add(uid);
  } catch (error) {
    logger.error('Recovery failed; next connection retries', error);
  } finally {
    kurtarmaKosuyor = false;
  }
}

/** Abonelik sessiz taraması oturum başına BİR kez: ilk soran alır. */
export function abonelikTaramasiniUstlen(): boolean {
  if (abonelikTaramasi !== 'yok') return false;
  abonelikTaramasi = 'alindi';
  return true;
}

export function tekSeferlikKaydol(kayit: TekSeferlikKayit): () => void {
  dinleyiciyiKur();
  const kimlik = siradakiKimlik++;
  tekSeferlikler.set(kimlik, kayit);
  return () => {
    tekSeferlikler.delete(kimlik);
    for (const [urun, sahip] of istekSahibi) if (sahip === kimlik) istekSahibi.delete(urun);
  };
}

/** Satın almayı başlatan kayıt — sunucu çağrısı onun fonksiyonuyla yapılır. */
export function istegiBaslatti(kayit: TekSeferlikKayit, productId: string): void {
  for (const [kimlik, k] of tekSeferlikler) if (k === kayit) istekSahibi.set(productId, kimlik);
}

export function abonelikKaydol(kayit: AbonelikKayit): () => void {
  dinleyiciyiKur();
  const kimlik = siradakiKimlik++;
  abonelikler.set(kimlik, kayit);
  return () => {
    abonelikler.delete(kimlik);
  };
}

/** Yalnız testler: modül durumunu sıfırlar (yerel dinleyici sahtesi testte yenilenir). */
export function __testSifirla(): void {
  tekSeferlikler.clear();
  abonelikler.clear();
  istekSahibi.clear();
  isleniyor.clear();
  bitti.clear();
  abonelikIsleniyor.clear();
  dinleyiciKuruldu = false;
  kurtarilanKullanicilar.clear();
  kurtarmaKosuyor = false;
  abonelikTaramasi = 'yok';
}
