/**
 * Mağazanın SAF kuralları (A-16) — iOS `PurchaseScreen.swift` /
 * `SubscriptionStatus.swift` (`origin/sk` @ 4e6228de) mantığının RN ikizi.
 * React yok, ağ yok: hepsi `__tests__/sk-magaza/kurallar.test.ts`te.
 *
 * Değişmez ilkeler (iOS yorumlarından taşındı):
 *  - Fiyat YALNIZ mağazadan (Play). Gelmediyse uydurulmaz; düğme KAPANIR ve
 *    nedeni söylenir (`offer.fault.storeNotReady`).
 *  - "BEST RATE" yalnız her kademenin Play fiyatı varken, gerçek orandan.
 *  - Deneme satırı yalnız satın alınacak teklifin GERÇEK ücretsiz fazı varken;
 *    süre Play'in bildirdiği dönemden türetilir, elle "7" yazılmaz.
 *  - Sunucu "bu çağrıda bir şey vermedim" derse tören yok (A-4 `teslimKarari`).
 */
import type { H2oKapisi, PaketKatalogSatiri, TopupSatiri } from './sozlesme';
import { kisaSayiMetni, sayiMetni, type SayiDili } from '../../sayi/sayi';

// ── Sekmeler ───────────────────────────────────────────────────────────

/** iOS `PurchaseTab` — `rawValue` KİMLİKTİR (yol + analitik), gösterim ayrı. */
export const SEKMELER = ['subscriptions', 'gold', 'packs'] as const;
export type MagazaSekmesi = (typeof SEKMELER)[number];
export const sekmeCoz = (s: unknown): MagazaSekmesi =>
  (SEKMELER as readonly string[]).includes(s as string) ? (s as MagazaSekmesi) : 'subscriptions';

// ── Abonelik kademeleri ─────────────────────────────────────────────────

/**
 * iOS `SubscriptionProductID` — kademe kimliği SUNUCUNUN `tierLevel`ıdır
 * (seed 1/2/3/4); Android'de ürün dizesi sabit yazılmaz, plan sunucudan gelir.
 * `rank` = iOS `ascension.rank` (taç çerçevesi 0…3). İkon kodları ve madde
 * anahtarları iOS kartlarının birebiri (`PurchaseScreen.swift:937-1069`).
 */
export type KademeAnahtari = 'basic' | 'premium' | 'pro' | 'ultimate';
export interface KademeMetinleri {
  rozet: string;
  ad: string;
  aciklama: string;
  ilk: readonly string[];
  herAy: readonly string[];
  etkin: string;
  tamam: string;
}
export interface KademeTanimi {
  seviye: 1 | 2 | 3 | 4;
  anahtar: KademeAnahtari;
  /** Kart başlığı — iOS'ta da çevrilmeyen marka adı. */
  ad: 'BASIC' | 'PREMIUM' | 'PRO' | 'ULTIMATE';
  rank: 0 | 1 | 2 | 3;
  hediyeIkonlari: readonly string[];
  /** iOS kartının dil anahtarları — LİTERAL (dil üreticisi bunları koddan okur). */
  metin: KademeMetinleri;
}
export const KADEMELER: readonly KademeTanimi[] = [
  {
    seviye: 1, anahtar: 'basic', ad: 'BASIC', rank: 0,
    hediyeIkonlari: ['ITM_001', 'REFINEMENT_BOOST_SCROLL', 'REFINEMENT_COPY_SCROLL'],
    metin: {
      rozet: 'subs.basic.badge', ad: 'purchase.tier.basic.name', aciklama: 'subs.basic.desc',
      ilk: ['subs.basic.fp1', 'subs.basic.fp2', 'subs.basic.fp3', 'subs.basic.fp4'],
      herAy: ['subs.basic.em1', 'subs.basic.em2'],
      etkin: 'subs.basic.activated', tamam: 'subs.basic.ok1',
    },
  },
  {
    seviye: 2, anahtar: 'premium', ad: 'PREMIUM', rank: 1,
    hediyeIkonlari: ['ITM_001', 'ITM_002', 'ITM_003', 'ITM_004', 'REFINEMENT_BOOST_SCROLL', 'REFINEMENT_COPY_SCROLL'],
    metin: {
      rozet: 'subs.premium.badge', ad: 'purchase.tier.premium.name', aciklama: 'subs.premium.desc',
      ilk: ['subs.premium.fp1', 'subs.premium.fp2', 'subs.premium.fp3', 'subs.premium.fp4'],
      herAy: ['subs.premium.em1', 'subs.premium.em2', 'subs.premium.em3'],
      etkin: 'subs.premium.activated', tamam: 'subs.premium.ok1',
    },
  },
  {
    seviye: 3, anahtar: 'pro', ad: 'PRO', rank: 2,
    hediyeIkonlari: ['ITM_001', 'ITM_003', 'ITM_005', 'ITM_007', 'REFINEMENT_BOOST_SCROLL', 'REFINEMENT_COPY_SCROLL'],
    metin: {
      rozet: 'subs.pro.badge', ad: 'purchase.tier.pro.name', aciklama: 'subs.pro.desc',
      ilk: ['subs.pro.fp1', 'subs.pro.fp2', 'subs.pro.fp3', 'subs.pro.fp4'],
      herAy: ['subs.pro.em1', 'subs.pro.em2', 'subs.pro.em3', 'subs.pro.em4'],
      etkin: 'subs.pro.activated', tamam: 'subs.pro.ok1',
    },
  },
  {
    seviye: 4, anahtar: 'ultimate', ad: 'ULTIMATE', rank: 3,
    hediyeIkonlari: ['ITM_001', 'ITM_002', 'ITM_005', 'ITM_007', 'ITM_008', 'REFINEMENT_BOOST_SCROLL'],
    metin: {
      rozet: 'subs.ultimate.badge', ad: 'purchase.tier.ultimate.name', aciklama: 'subs.ultimate.desc',
      ilk: ['subs.ultimate.fp1', 'subs.ultimate.fp2', 'subs.ultimate.fp3', 'subs.ultimate.fp4'],
      herAy: ['subs.ultimate.em1', 'subs.ultimate.em2', 'subs.ultimate.em3', 'subs.ultimate.em4'],
      etkin: 'subs.ultimate.activated', tamam: 'subs.ultimate.ok1',
    },
  },
];

/** Kullanıcının aktif seviyesi: 0 yok · 1…4 (iOS `activeTierLevel`). */
export const aktifSeviye = (abonelik: { status?: string; subscriptionPlan?: { tierLevel?: number } | null } | null | undefined): number =>
  abonelik && (abonelik.status === undefined || abonelik.status === 'ACTIVE')
    ? abonelik.subscriptionPlan?.tierLevel ?? 0
    : 0;

/** iOS `isTierActive`: bu kademe ve altı aktif sayılır. */
export const kademeAktifMi = (seviye: number, aktif: number) => seviye <= aktif;

/** iOS `isNextAscension`: henüz aktif değil + tam bir üst basamak. */
export const siradakiBasamakMi = (seviye: number, aktif: number) =>
  !kademeAktifMi(seviye, aktif) && seviye === aktif + 1;

/** Paid IAP yerine erken-destekçi hediyesi: sunucu `originalTransactionId`yi boş bırakır. */
export const erkenDestekciMi = (abonelik: { originalTransactionId?: string | null } | null | undefined) =>
  !!abonelik && abonelik.originalTransactionId == null;

// ── Play abonelik teklifi: fiyat + deneme ───────────────────────────────

/**
 * Satın alınacak teklif — A-4 `useSubscriptionController` İLK teklifin
 * `offerToken`ını kullanır; ekran da AYNI teklifi anlatmak zorunda.
 */
export const satinAlinacakTeklif = (
  teklifler: ProductSubscriptionAndroidOfferDetails[] | null | undefined,
): ProductSubscriptionAndroidOfferDetails | undefined => teklifler?.[0];

/**
 * Play teklifinin okunan kısmı — `react-native-iap` `ProductSubscriptionAndroidOfferDetails`
 * ile YAPISAL olarak aynı (çağrı yerinde tsc denetler). Kütüphane tipi burada
 * içe aktarılmaz: bu dosya saf kalır (RN'siz ortamda — Server kanıt koşusu — da derlenir).
 */
export interface PlayFazi {
  billingCycleCount: number;
  billingPeriod: string;
  formattedPrice: string;
  priceAmountMicros: string;
  recurrenceMode: number;
}
export interface ProductSubscriptionAndroidOfferDetails {
  offerToken: string;
  pricingPhases: { pricingPhaseList: PlayFazi[] };
}

/** Play abonelik ürününün okunan kısmı (`ProductSubscription`; iOS dalı bu alanları taşımaz). */
export type PlayAbonelikUrunu = {
  displayPrice?: string | null;
  subscriptionOfferDetailsAndroid?: ProductSubscriptionAndroidOfferDetails[] | null;
};

/**
 * Kartın fiyatı = teklifin YİNELENEN fazı (recurrenceMode 1 = sonsuz). Deneme
 * fazı "Free" basmasın: ücretsiz deneme ayrı satırda söylenir. Faz yoksa
 * Play'in `displayPrice`ı; o da yoksa '' (düğme kapanır).
 */
export const abonelikFiyati = (urun: PlayAbonelikUrunu | null | undefined): string => {
  if (!urun) return '';
  const fazlar = satinAlinacakTeklif(urun.subscriptionOfferDetailsAndroid)?.pricingPhases?.pricingPhaseList ?? [];
  const yinelenen = [...fazlar].reverse().find(f => f.recurrenceMode === 1 && f.priceAmountMicros !== '0');
  return (yinelenen?.formattedPrice ?? urun.displayPrice ?? '').trim();
};

/** ISO-8601 süre (P7D · P1W · P1M · P1Y · P2W3D) → gün. Tanınmazsa null (uydurulmaz). */
export const donemGun = (iso: string | null | undefined): number | null => {
  const m = /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?$/.exec(iso ?? '');
  if (!m || iso === 'P') return null;
  const [, y, ay, h, g] = m.map(x => (x ? Number(x) : 0));
  // iOS `denemeSatiri` birimleri: gün 1 · hafta 7 · ay 30 · yıl 365.
  const gun = y * 365 + ay * 30 + h * 7 + g;
  return gun > 0 ? gun : null;
};

/**
 * iOS F11.14 deneme ifşası — `subs.trial.line` için (gün, sonraki fiyat).
 * Yalnız satın alınacak teklifin İLK fazı ücretsizse (micros "0") ve sonrasında
 * gerçek bir yinelenen fiyat varsa. Aksi hâlde null: boş vaat yok.
 */
export const denemeBilgisi = (urun: PlayAbonelikUrunu | null | undefined): { gun: number; sonraFiyat: string } | null => {
  const fazlar = satinAlinacakTeklif(urun?.subscriptionOfferDetailsAndroid)?.pricingPhases?.pricingPhaseList ?? [];
  const ilk = fazlar[0];
  if (!ilk || ilk.priceAmountMicros !== '0') return null;
  const birim = donemGun(ilk.billingPeriod);
  if (!birim) return null;
  const gun = birim * Math.max(1, ilk.billingCycleCount || 1);
  const sonra = fazlar.slice(1).find(f => f.priceAmountMicros !== '0');
  if (!sonra?.formattedPrice) return null;
  return { gun, sonraFiyat: sonra.formattedPrice };
};

// ── Fiyat hazırlığı (Gold / H2O / paket) ────────────────────────────────

/**
 * iOS `GoldTierRow.isPriceUnready`: fiyat boş ya da yer tutucu ("—") ise
 * düğme BASILAMAZ. Yük taşıyan ayrıntı: placeholder BOŞ DEĞİL olabilir.
 */
export const fiyatHazirMi = (fiyat: string | null | undefined): boolean => {
  const k = (fiyat ?? '').trim();
  return k.length > 0 && k !== '—' && k !== '-';
};

// ── Gold kademeleri ─────────────────────────────────────────────────────

/** Sunucu kataloğu, miktara göre küçükten büyüğe (iOS `goldPacks`). */
export const miktaraGore = (satirlar: readonly TopupSatiri[]): TopupSatiri[] =>
  [...satirlar].sort((a, b) => (Number(a.amount) || 0) - (Number(b.amount) || 0));

/** iOS `packName` — üç kademe Pouch/Chest/Vault; fazlası "Gold Pack N" (iOS'ta da çevrilmez). */
export const goldPaketAdi = (i: number): string =>
  ['Gold Pouch', 'Gold Chest', 'Gold Vault'][i] ?? `Gold Pack ${i + 1}`;

/** iOS `forgeLevels`: Σ1..N = N(N+1)/2 ≤ G → N ≈ √(2G) (deterministik değer çıpası). */
export const reforgeSeviyesi = (miktar: string | number): number =>
  Math.floor(Math.sqrt(2 * (Number(miktar) || 0)));

/** iOS `formattedGoldAmount` — tam sayı, gruplu; ayraç oyuncunun dili (KARAR 52 i): EN `25,000` · TR `25.000`. */
export const miktarBicimi = (miktar: string | number, dil: SayiDili): string =>
  sayiMetni(Math.trunc(Number(miktar) || 0), dil, { max: 0 });

/**
 * iOS `bestRateID` — oran Play fiyatından (oyuncunun gerçek storefront'u).
 * Bir kademenin fiyatı bile yoksa rozet HİÇ basılmaz; tek kademede de yok.
 */
export const enIyiOran = (
  satirlar: readonly TopupSatiri[],
  fiyatMikro: (googleId: string | undefined) => number | null,
): string | null => {
  if (satirlar.length < 2) return null;
  const oranlar: Array<[string, number]> = [];
  for (const s of satirlar) {
    const mikro = fiyatMikro(s.googleProductId);
    const miktar = Number(s.amount) || 0;
    if (!mikro || mikro <= 0 || miktar <= 0) return null;
    oranlar.push([s.id, miktar / mikro]);
  }
  return oranlar.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
};

// ── H2O ─────────────────────────────────────────────────────────────────

/**
 * H2O satışı AÇIK mı — Server'ın ödeme kapısıyla aynı iki bayrak, aynı
 * kaynaktan. Biri okunamadıysa (`null`) KAPALI: belirsizlikte para alınmaz.
 */
export const h2oAcikMi = (kapi: H2oKapisi | null | undefined): boolean =>
  kapi?.semsiye === true && kapi?.modul === true;

// ── Paketler ────────────────────────────────────────────────────────────

export const KURUCU_ANAHTARI = 'genesis_founder';
/** iOS `starterPackProductID` paketinin sunucu anahtarı (`PackCatalogViewModel.excludedKeys`). */
export const BASLANGIC_ANAHTARI = 'starter_499';

export interface PaketIcerigi {
  itemCode: string;
  quantity: number;
  /**
   * KARAR 105 (c) · Server Blok 290 add-only: satırdaki eşyanın katalog adı (DB `Item.name`);
   * katalogda yoksa ya da eski sunucuda alan yoksa `null`.
   */
  name: string | null;
}

/** `itemsJson` / `items` → güvenli liste (bozuk satır atlanır, uydurulmaz). */
export const paketIcerigi = (ham: unknown): PaketIcerigi[] =>
  Array.isArray(ham)
    ? ham.flatMap(x => {
        const o = x as { itemCode?: unknown; quantity?: unknown; name?: unknown };
        return typeof o?.itemCode === 'string'
          ? [
              {
                itemCode: o.itemCode,
                quantity: Math.max(1, Math.trunc(Number(o.quantity) || 1)),
                name: typeof o.name === 'string' && o.name.trim() !== '' ? o.name : null,
              },
            ]
          : [];
      })
    : [];

/**
 * KARAR 105: `name ?? itemCode` — eşya adı sunucu kataloğundan; yoksa kod OLDUĞU GİBİ.
 * İstemci koddan ad üretmez (eski iOS `prettyFounderItemName` aynası "Itm 001" /
 * "Refinement Boost Scroll" üretiyordu).
 */
export const esyaAdi = (i: Pick<PaketIcerigi, 'itemCode' | 'name'>): string => i.name ?? i.itemCode;

export const esyaSatiri = (i: PaketIcerigi) => (i.quantity > 1 ? `${i.quantity}x ${esyaAdi(i)}` : esyaAdi(i));

/** iOS `dynamicPackContentsLine`: "5,000 Gold + 3x Boost Scroll" — erişim paketinde ''. */
export const paketIcerikSatiri = (gold: number, ham: unknown, dil: SayiDili): string => {
  const parcalar: string[] = [];
  if (gold > 0) parcalar.push(`${miktarBicimi(gold, dil)} Gold`);
  for (const i of paketIcerigi(ham)) parcalar.push(esyaSatiri(i));
  return parcalar.join(' + ');
};

/**
 * Paket rafı: kurucu ve başlangıç paketleri kendi kartlarında çizilir, dinamik
 * rafta İKİNCİ kez çizilmez (iOS `excludedKeys`). Google kimliği olmayan
 * paket Android'de satılamaz → rafta yok (ölü düğme yasağı).
 */
export const dinamikRaf = (katalog: readonly PaketKatalogSatiri[]): PaketKatalogSatiri[] =>
  katalog.filter(p => p.key !== KURUCU_ANAHTARI && p.key !== BASLANGIC_ANAHTARI && !!p.googleProductId);

/** Kurucu teklifinin Google ürünü — teklif yalnız Apple kimliği taşır, katalogdan `key` ile eşlenir. */
export const kurucuGoogleKimligi = (
  teklifKey: string | undefined,
  katalog: readonly PaketKatalogSatiri[],
): string | null => (teklifKey ? katalog.find(p => p.key === teklifKey)?.googleProductId ?? null : null);

// ── Geri sayım (Genesis) ────────────────────────────────────────────────

/** iOS `TimeWindow.clock`: `%02d:%02d:%02d` — saat 24'ü aşınca birikir (gün birimi yok). */
export const saatBicimi = (saniye: number): string => {
  const s = Math.max(0, Math.floor(saniye));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const sn = s % 60;
  const iki = (n: number) => String(n).padStart(2, '0');
  return `${iki(sa)}:${iki(dk)}:${iki(sn)}`;
};

/**
 * Sunucu saatine göre kalan saniye: istemci saati güvenilmez; `serverNow`
 * okunduğu anki farkla ileri sarılır (iOS `remainingSeconds(now:)`).
 * Pencere sonu yoksa null (süresiz — sayaç çizilmez).
 */
export const kalanSaniye = (
  windowEndsAt: string | null | undefined,
  serverNow: string,
  okunduguAnMs: number,
  simdiMs: number,
): number | null => {
  if (!windowEndsAt) return null;
  const son = Date.parse(windowEndsAt);
  const sunucu = Date.parse(serverNow);
  if (!Number.isFinite(son) || !Number.isFinite(sunucu)) return null;
  return Math.max(0, (son - (sunucu + (simdiMs - okunduguAnMs))) / 1000);
};

// ── VIP kartı ───────────────────────────────────────────────────────────

/** iOS `vipStatusCard` ilerleme oranı (0…1). */
export const vipIlerleme = (into?: number, gerekli?: number): number =>
  Math.min(1, Math.max(0, (into ?? 0) / Math.max(1, gerekli ?? 1)));

/** iOS `formatToShortNumber`: 1.5K · 22.5K · 3.4M · 747.3B (bir ondalık, AŞAĞI, sondaki .0 düşer); TR `1,5 B`. */
export const kisaSayi = (n: number, dil: SayiDili): string => kisaSayiMetni(n, dil);

// ── Abonelik durumu ─────────────────────────────────────────────────────

/** ISO tarih → Date; kesirli ve düz biçim ikisi de (iOS `expiryDate`). Bozuksa null. */
export const isoTarih = (s: string | null | undefined): Date | null => {
  if (!s) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t) : null;
};

/**
 * iOS "AYNI KARTTA İKİ ÇELİŞİK CÜMLE" düzeltmesi: yenileme açıkken tarih bir
 * BİTİŞ değil SONRAKİ TAHSİLATtır → etiket durumdan okunur.
 */
export const tarihEtiketi = (otomatikYenileme: boolean): 'subs.renewsOn' | 'subs.expiresOn' =>
  otomatikYenileme ? 'subs.renewsOn' : 'subs.expiresOn';
