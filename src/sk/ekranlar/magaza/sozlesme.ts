/**
 * Mağazanın Server sözleşmesi (A-16) — okunan uçlar ve OKUNAN ALANLAR.
 *
 * Kaynak Server `sk` @ 3eab805d (salt okundu; Server-3 `owned`): `purchase.controller.ts`
 * (paket kataloğu) · `store-offer.service.ts` (Genesis) · `caravan.topup.*`
 * (TOPUP listesi: GOLD + H2O) · `subscription.plan.service.ts` ·
 * `subscription.controller.ts` (`/active`) · `vip.service.ts` ·
 * `orders.service.ts` · `feature-flag.route.ts` (`/config/flags`).
 *
 * SATIN ALMA bu dosyada YOK: `POST /purchases` ve `/subscriptions/{purchase,
 * restore}` A-4'ün kancalarından geçer (`hook/iap/*`, `hook/subscription/*`);
 * mağaza onları SALT KULLANIR. İkinci bir para yolu yazılmaz.
 *
 * `OKUNAN_ALANLAR` sözleşme testinin girdisidir: istemcinin okuduğu her alan
 * Server aynasında (`sozlesme/sunucu.json`, `sozlesme/uret.mjs --dogrula`)
 * VAR olmak zorunda — yoksa ekran sessizce boş/yanlış çizer.
 */

/** `GET /purchases/packs/catalog` — vitrin kalkanının bloklamadığı aktif paketler. */
export interface PaketKatalogSatiri {
  key: string;
  appleProductId: string;
  googleProductId: string;
  name: string;
  description: string | null;
  gold: number;
  /** `[{ itemCode, quantity, level?, name }]` — `name` katalog adı (KARAR 105 c, Server 290 add-only; yoksa null). */
  itemsJson: unknown;
  founderWindowHours: number | null;
  /**
   * Server-3 (`sk-play-paket`): oyuncunun bu paketi TAMAMLANMIŞ alımla aldığı
   * (kullanıcıya özel; tek seferlik paket Play'de artık consume edilmez).
   * iOS'un Apple yetki listesinden okuduğu "Owned"ın Android kaynağı.
   */
  owned: boolean;
}

/** `GET /store-offers/founder`. `pack` Google kimliği TAŞIMAZ → katalogla `key` üstünden eşlenir. */
export interface KurucuTeklifi {
  available: boolean;
  serverNow: string;
  windowEndsAt?: string | null;
  pack?: {
    key: string;
    appleProductId: string;
    name: string;
    description: string | null;
    gold: number;
    items: unknown;
    priceUsd: number;
  };
}

/** `GET /caravan/topups` (oyuncu: yalnız ACTIVE + abonelik-dışı ürünler). */
export interface TopupSatiri {
  id: string;
  currency: string;
  amount: string;
  googleProductId?: string;
  appleProductId?: string;
  defaultPrice?: string;
  defaultPriceCurrency?: string;
}

/** `GET /vip/status` — kapalıyken yalnız `{ available: false }`. */
export interface VipDurumu {
  available: boolean;
  tierName?: string;
  color?: string | null;
  lifetimePoints?: number;
  activePerksEnabled?: boolean;
  nextTier?: { tier: number; name: string; pointsNeeded: number } | null;
  pointsIntoTier?: number;
  pointsForNextTier?: number;
}

/** `GET /orders/standings` — yalnız mağazanın okuduğu kısım. */
export interface SiraDurumu {
  available: boolean;
  orders?: Array<{ order: string; members: number }>;
  me?: { order: string; points: number; rank: number | null } | null;
  vanguard?: Array<{ rank: number; name: string; points: number; isMe: boolean }>;
}

/**
 * H2O satışının iki kapısı — Server `purchase.service.ts:395` ile AYNI ve
 * AYNI KAYNAKTAN: şemsiye `SK_BOOTSTRAP_ENABLED` DÜNYA değeriyle
 * (`skAcikMi()` → `bayrakAcikMi`, allowlist'e bakmaz → istemcide
 * `/sk/bootstrap › globalFlags`), modül `SK_IAP_H2O_ENABLED` KULLANICI
 * değeriyle (`skModulAcikMi` → `/config/flags`). Kapalıyken sunucu ödeme
 * SONRASI 410 döner ve Play işlemi kuyrukta kalır (3 günde iade) — o yüzden
 * kapalı kapıda H2O düğmesi ÇİZİLMEZ.
 */
export const H2O_SEMSIYE_BAYRAGI = 'SK_BOOTSTRAP_ENABLED';
export const H2O_MODUL_BAYRAGI = 'SK_IAP_H2O_ENABLED';

/** H2O kapısının iki okuması; `null` = okunamadı (→ kapalı sayılır). */
export interface H2oKapisi {
  semsiye: boolean | null;
  modul: boolean | null;
}

/** Mağazanın ÇAĞIRDIĞI uçlar (salt okuma). Sözleşme testi bunları Server rota tablosunda arar. */
export const MAGAZA_UCLARI = [
  'GET /purchases/packs/catalog',
  'GET /store-offers/founder',
  'GET /caravan/topups',
  'GET /vip/status',
  'GET /orders/standings',
  'GET /config/flags',
  'GET /sk/bootstrap',
] as const;

/** A-4 kancalarının mağaza adına çağırdığı uçlar (mağaza bunları doğrudan çağırmaz). */
export const A4_UCLARI = [
  'POST /purchases',
  'GET /subscriptions/plans',
  'GET /subscriptions/active',
  'POST /subscriptions/purchase',
  'POST /subscriptions/restore',
] as const;

/** İstemcinin OKUDUĞU alanlar — her biri Server aynasında olmalı. */
export const OKUNAN_ALANLAR = {
  paketKatalogu: ['key', 'googleProductId', 'name', 'description', 'gold', 'itemsJson', 'owned'],
  kurucuTeklifi: ['available', 'serverNow', 'windowEndsAt', 'pack'],
  kurucuPaketi: ['key', 'name', 'description', 'gold', 'items'],
  /** `itemsJson[i]` (katalog) — KARAR 105: ad sunucudan (`name ?? itemCode`). */
  paketSatiri: ['itemCode', 'quantity', 'name'],
  /** `pack.items[i]` (Genesis) — aynı satır biçimi. */
  kurucuPaketSatiri: ['itemCode', 'quantity', 'name'],
  topup: ['id', 'currency', 'amount', 'googleProductId', 'defaultPrice', 'defaultPriceCurrency'],
  vipDurumu: ['available', 'tierName', 'color', 'lifetimePoints', 'activePerksEnabled', 'nextTier', 'pointsIntoTier', 'pointsForNextTier'],
  siraDurumu: ['available', 'orders', 'me', 'vanguard'],
  abonelikPlani: ['id', 'name', 'tierLevel', 'googleProductId', 'storeProductId'],
} as const;
