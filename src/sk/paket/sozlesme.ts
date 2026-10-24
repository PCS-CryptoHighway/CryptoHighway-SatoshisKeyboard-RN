/**
 * SK PACKS sözleşmesi (A-24; iOS `SK/Paket/SKPaketServisi.swift` @ origin/sk 4e6228de;
 * KARAR 55 KEYS sütunu + hediye Cosmetic paketi: iOS d57474b2 @ origin/sk 7a022985).
 *
 * Server `sk` · `features/sk/sk.kimlikli.route.ts` (M2 · S2-c, bayrak
 * `SK_PACKS_ENABLED`, KAPALI DOĞAR → kapalıyken her uç 404):
 *
 *   GET  /sk/packs                        → çıplak dizi: paketler + ORANLAR (+ `gift`)
 *   POST /sk/packs/open                   → {opening, balances} (201 yeni · 200 aynı openingId)
 *                                           gövde {openingId, packId, currency, gift?}
 *   POST /sk/packs/:openingId/sell-back   → {refund, currency, balances}
 *   GET  /sk/packs/openings?cursor        → çıplak dizi (20'lik keyset)
 *   GET  /sk/wallet                       → `balances` (`keyUnits` dahil) + `keysEarnable`
 *                                           (KARAR 55 c; iOS `SKPaketServisi.cuzdaniYukle`)
 *
 * ═══ KEYS SÜTUNU = SUNUCU KATALOĞU (DERSLER KARAR 55) ═══
 * Para listesi istemcide sabit DEĞİL: `price/chainFee/buyback` kayıtlarında
 * `keys` anahtarı yalnız sunucu yüklemi `keysKazanilir()` doğruyken vardır
 * (Server `sk-paket/paket.rules.ts` `katalogParalari` · `PaketFiyatlari`).
 * Katalog `keys` vermezse `paketParalari` süzgeci onu çizmez; verirse üçüncü
 * sütun kendiliğinden doğar (iOS `SKPaketDTO.paralar`). KEYS birimi keyUnits.
 *
 * ═══ ORANLAR YALNIZ SUNUCUDAN ═══
 * Bu klasörde tek bir oran sayısı YOK (iOS `sk_paket_oran_guard` O1/O2 →
 * `__tests__/oranNobeti.test.ts`). Gösterilen her yüzde `weightBps`ten türer.
 *
 * ═══ ÇALIŞMA ANINDA DENETİM ═══
 * Tel tipleri TypeScript'te yalnız bir sözdür; burada her cevap okunurken
 * ölçülür. Zorunlu alan yoksa ya da tipi yanlışsa o kayıt DÜŞER (iOS
 * `Decodable` gibi: liste tek bozuk kayıtla tümden düşer — eksik tablo
 * "tamam" görünmez). Opsiyonel alanlar iOS'ta opsiyonel olanlardır; gelmezse
 * ekran o parçayı çizmez, uydurmaz.
 */
import { sayiMetni, yuzdeEki } from '../sayi/sayi';
import { grupla } from '../para/sanalDolar';

// ── Uçlar (tek kaynak: servis bu tablodan çağırır, sözleşme testi bunu ölçer) ──

export const PAKET_BAYRAGI = 'SK_PACKS_ENABLED';

export const UCLAR = {
  liste: { yontem: 'GET', yol: '/sk/packs' },
  ac: { yontem: 'POST', yol: '/sk/packs/open' },
  geriSat: { yontem: 'POST', yol: '/sk/packs/{openingId}/sell-back' },
  defter: { yontem: 'GET', yol: '/sk/packs/openings' },
  /** Bakiye OPEN'dan ÖNCE (KARAR 55 e) + `keysEarnable` — iOS `cuzdaniYukle`. */
  cuzdan: { yontem: 'GET', yol: '/sk/wallet' },
} as const;

export const geriSatYolu = (openingId: string) =>
  UCLAR.geriSat.yol.replace('{openingId}', encodeURIComponent(openingId));

// ── Para ─────────────────────────────────────────────────────────────────

/**
 * Paket parası — Server `PAKET_PARALARI` (`paket.rules.ts`). `keys` listede VAR
 * ama yalnız katalog fiyat verdiğinde çizilir (KARAR 55 c; §9 D8'in "M2'de
 * çizilmez" koşulu KARAR 55 ile sunucu yüklemine bağlandı — iOS `SKPaketParasi`).
 */
export const PAKET_PARALARI = ['gold', 'h2o', 'keys'] as const;
export type PaketParasi = (typeof PAKET_PARALARI)[number];

export const paraOku = (v: unknown): PaketParasi | undefined => {
  const s = typeof v === 'string' ? v.toLowerCase() : '';
  return (PAKET_PARALARI as readonly string[]).includes(s) ? (s as PaketParasi) : undefined;
};

/** Sayı biçimi uygulamanın dilinde (iOS `.formatted` gruplaması) — tek biçimleyici `src/sk/sayi` (KARAR 52 i). */
const sayi = (n: number, dil: string, kesir: number) =>
  sayiMetni(n, dil === 'tr' ? 'tr' : 'en', { min: kesir, max: kesir });

/** 1 KEYS = 1e8 keyUnits (Server `KEY_PER_KEYS`; iOS `SKKeysBicim.birim`). */
export const KEY_PER_KEYS = 100_000_000;
const KEYS_HANE = 10_000; // 4 hane

/**
 * KEYS sayısı — KARAR 52 (i): sabit 4 hane, uygulamanın SEÇİLİ dili. EN
 * `0.6720 KEYS` · TR `0,6720 KEYS` (iOS `SKKeysBicim.metin`; Server
 * `sk-forge/engel.rules.ts` `keysMetni`). Tam sayıyla: keyUnits önce 0,0001
 * KEYS'e (1e4 keyUnits) yarım sıfırdan uzağa iner — kayan nokta yok; sıfıra
 * yuvarlanan negatif işaretsizdir.
 */
export const keysMetni = (keyUnits: number, dil: string): string => {
  const adim = KEY_PER_KEYS / KEYS_HANE;
  const m = Math.abs(keyUnits);
  const onBinde = Math.floor((m + adim / 2) / adim);
  const tam = Math.floor(onBinde / KEYS_HANE);
  const kesir = String(onBinde % KEYS_HANE).padStart(4, '0');
  const isaret = keyUnits < 0 && onBinde !== 0 ? '-' : '';
  const [binlik, ondalik] = dil === 'tr' ? ['.', ','] : [',', '.'];
  return `${isaret}${grupla(String(tam), binlik)}${ondalik}${kesir} KEYS`;
};

/** Sunucu birimi → oyuncu metni (iOS `SKPaketParasi.metin`). Gold tam sayı, H2O centi, KEYS keyUnits. */
export const paraMetni = (para: PaketParasi, miktar: number, dil: string): string => {
  if (para === 'gold') return `${sayi(miktar, dil, 0)} gold`;
  if (para === 'keys') return keysMetni(miktar, dil);
  return `${sayi(miktar / 100, dil, miktar % 100 === 0 ? 0 : 2)} H2O`;
};

// ── Nadirlik ─────────────────────────────────────────────────────────────

export const NADIRLIKLER = ['common', 'rare', 'epic', 'relic'] as const;
export type PaketNadirligi = (typeof NADIRLIKLER)[number];

export const nadirlikOku = (v: unknown): PaketNadirligi | undefined => {
  const s = typeof v === 'string' ? v.toLowerCase() : '';
  return (NADIRLIKLER as readonly string[]).includes(s) ? (s as PaketNadirligi) : undefined;
};

export const nadirlikAnahtari = (n: PaketNadirligi) => `sk.paket.nadirlik.${n}`;

// ── Oran biçimi (iOS `SKOranBicimi`) ─────────────────────────────────────

/** Tam tablo = 10 000 bps — oran değeri değil, baz puanın tanımı. */
export const TAM_TABLO_BPS = 10_000;

/** 5 500 → EN "55%" · TR "%55" · 450 → "4.5%" · "%4,5" (prototip `toFixed` kuralı; % yeri dilden, KARAR 52 i). */
export const yuzde = (bps: number, dil: string): string =>
  yuzdeEki(sayi(bps / 100, dil, bps % 100 === 0 ? 0 : 1), dil === 'tr' ? 'tr' : 'en');

export const oranToplami = (oranlar: readonly PaketOrani[]): number =>
  oranlar.reduce((t, o) => t + o.weightBps, 0);

// ── Tel tipleri ──────────────────────────────────────────────────────────

/** Server `PaketFiyatlari`: gold tam · h2o centi · `keys` keyUnits ve İSTEĞE BAĞLI (KARAR 55 c). */
export type ParaDegeri = { gold?: number; h2o?: number; keys?: number };

/**
 * S2-k hediye paketi (`paket.rules.ts` `PaketDTO.gift`): yalnız Cosmetic Pack'te
 * dolu, Scroll'da `null`. `available` bu oyuncu için (bağlı cüzdan + henüz
 * açılmamış); değer ve geri alım gold (iOS `SKPaketHediyeDTO`).
 */
export type PaketHediyesi = { available: boolean; valueGold?: number; buyback?: number };

export type PaketOrani = { id: string; label: string; weightBps: number; rarity: string };

export type Paket = {
  id: string;
  name: string;
  blurb: string;
  price: ParaDegeri;
  chainFee?: ParaDegeri;
  /** Açılış anındaki geri alım tutarı, her para için (sunucu hesaplar). */
  buyback?: ParaDegeri;
  odds: PaketOrani[];
  /** Hediye paketi — yalnız Cosmetic Pack'te; alan gelmezse düğme çizilmez. */
  gift?: PaketHediyesi;
};

/**
 * `balances` = `/sk/wallet` §4.5 biçimi (Server `sk-cuzdan/cuzdan.service.ts`
 * `skBakiyeleri`): `{usdCents, gold, h2oCenti, keyUnits}`. Açılış ve geri alım
 * cevapları da `keyUnits` taşır (S2-k; iOS `SKPaketBakiyeDTO`).
 */
export type PaketBakiyesi = { gold?: number; h2oCenti?: number; keyUnits?: number };

/** `GET /sk/wallet` gövdesinin paket ekranının okuduğu alanları (iOS Blok 455: `SKCuzdanDurumuDTO`). */
/**
 * `/sk/wallet` `activity[]` satırı — Server `CuzdanGovdesi.activity` (Blok 361, KARAR 115) bire bir:
 * oyunun tek defterindeki (EconomyMutation) para taşıyan satır. `usdCents` P1X'tir (100 P1X = $1 ⇒
 * P1X = cent), bedel eksi; `gold` işaretli; `items` eşya kalemleri (H2O centi dahil). RN Blok 364.
 */
export type CuzdanHareketi = {
  kind: string;
  usdCents: number;
  gold: number;
  items: Array<{ itemCode: string; quantity: number }>;
  createdAt: string;
};

export type PaketCuzdani = { balances?: PaketBakiyesi; keysEarnable?: boolean; activity?: CuzdanHareketi[] };

export type PaketOdulu = {
  type: string;
  copy?: number;
  boost?: number;
  cosmeticId?: string;
  name?: string;
  kind?: string;
  serial?: number;
  season?: number;
};

export type PaketZari = { bps?: number; nonce?: number; seedHash?: string };

export type PaketAcilisi = {
  id: string;
  packId: string;
  currency: string;
  reward: PaketOdulu;
  rarity?: string;
  oddsId?: string;
  price?: number;
  roll?: PaketZari;
  /** Epoch ms — sunucunun verdiği an; istemci süre uydurmaz. */
  buybackUntil?: number;
  buybackAmount?: number;
  soldBackAt?: number;
  createdAt?: number;
  /** S2-k: hediye açılışı; para `gold` diye kaydedilir, fiyat 0 (`paket.service.ts`). */
  gift?: boolean;
};

export type PaketAcCevabi = { opening: PaketAcilisi; balances?: PaketBakiyesi };
export type PaketGeriSatCevabi = { refund: number; currency: string; balances?: PaketBakiyesi };

/**
 * Sözleşme testinin Server tipleriyle karşılaştırdığı alan kümeleri.
 * `okunan` = bu istemcinin çözdüğü alanlar; `okunmayan` = Server'ın gönderdiği
 * ama bilerek okunmayanlar (iOS da okumuyor). Server'a yeni alan gelirse test
 * kırılır ve karar istenir — sessiz kayma yok.
 */
export const ALANLAR = {
  paket: {
    // `gift` (S2-k hediye Cosmetic paketi, `{available, valueGold, buyback}|null`):
    // iOS d57474b2 I3 ile okunuyor → RN de (KARAR 55 h, parite).
    okunan: ['id', 'name', 'blurb', 'price', 'chainFee', 'buyback', 'odds', 'gift'],
    okunmayan: [] as string[],
  },
  oran: { okunan: ['id', 'label', 'weightBps', 'rarity'], okunmayan: [] as string[] },
  acilis: {
    okunan: ['id', 'packId', 'currency', 'reward', 'rarity', 'oddsId', 'price', 'roll',
      'buybackUntil', 'buybackAmount', 'soldBackAt', 'createdAt', 'gift'],
    // iOS `SKPaketAcilisiDTO` de okumuyor: ücret ekranda paketin `chainFee`inden,
    // kozmetik zarı defterde gösterilmiyor (ana zar yeterli).
    okunmayan: ['chainFee', 'cosmeticRoll'],
  },
  // `keyUnits` (KEYS × 1e8): KARAR 55 ile okunur (iOS `SKPaketBakiyeDTO`). `usdCents`
  // paket ekranının işi değil (iOS da okumuyor).
  bakiye: { okunan: ['gold', 'h2oCenti', 'keyUnits'], okunmayan: ['usdCents'] },
  // `/sk/wallet` (Server `CuzdanGovdesi`) — paket ekranı yalnız bu ikisini okur
  // (iOS `SKPaketServisi.cuzdaniYukle` › `c?.balances` · `c?.keysEarnable`; Blok 455'ten beri
  // tek ayna `SKCuzdanDurumuDTO`); gövdenin tamamı RN `uyanis/servis/tipler.ts › CuzdanDurumu`.
  cuzdan: { okunan: ['balances', 'keysEarnable'] },
} as const;

// ── Çalışma anı çözücüleri ───────────────────────────────────────────────

type Nesne = Record<string, unknown>;
const nesne = (v: unknown): v is Nesne => typeof v === 'object' && v !== null && !Array.isArray(v);
const tamSayi = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const dize = (v: unknown): v is string => typeof v === 'string';
/** Opsiyonel alan: yok/null → undefined; varsa tipi doğru olmalı, değilse kayıt düşer. */
const SAKAT = Symbol('sakat');
const ops = <T>(v: unknown, sina: (x: unknown) => x is T): T | undefined | typeof SAKAT =>
  v === undefined || v === null ? undefined : sina(v) ? v : SAKAT;
const an = (v: unknown): number | undefined | typeof SAKAT => {
  if (v === undefined || v === null) return undefined;
  if (!dize(v)) return SAKAT;
  const ms = Date.parse(v);
  return Number.isFinite(ms) ? ms : SAKAT;
};

const paraDegeri = (v: unknown): ParaDegeri | undefined | typeof SAKAT => {
  if (v === undefined || v === null) return undefined;
  if (!nesne(v)) return SAKAT;
  const gold = ops(v.gold, tamSayi);
  const h2o = ops(v.h2o, tamSayi);
  // KARAR 55 c: `keys` yalnız yüklem doğruyken gelir; yoksa anahtar hiç yazılmaz.
  const keys = ops(v.keys, tamSayi);
  if (gold === SAKAT || h2o === SAKAT || keys === SAKAT) return SAKAT;
  return {
    ...(gold !== undefined ? { gold } : {}),
    ...(h2o !== undefined ? { h2o } : {}),
    ...(keys !== undefined ? { keys } : {}),
  };
};

const hediyeCoz = (v: unknown): PaketHediyesi | undefined | typeof SAKAT => {
  if (v === undefined || v === null) return undefined;
  if (!nesne(v) || typeof v.available !== 'boolean') return SAKAT;
  const valueGold = ops(v.valueGold, tamSayi);
  const buyback = ops(v.buyback, tamSayi);
  if (valueGold === SAKAT || buyback === SAKAT) return SAKAT;
  return {
    available: v.available,
    ...(valueGold !== undefined ? { valueGold } : {}),
    ...(buyback !== undefined ? { buyback } : {}),
  };
};

export const oranCoz = (v: unknown): PaketOrani | undefined => {
  if (!nesne(v) || !dize(v.id) || !dize(v.label) || !tamSayi(v.weightBps) || !dize(v.rarity)) return undefined;
  return { id: v.id, label: v.label, weightBps: v.weightBps, rarity: v.rarity };
};

export const paketCoz = (v: unknown): Paket | undefined => {
  if (!nesne(v) || !dize(v.id) || !dize(v.name) || !dize(v.blurb) || !Array.isArray(v.odds)) return undefined;
  const price = paraDegeri(v.price);
  const chainFee = paraDegeri(v.chainFee);
  const buyback = paraDegeri(v.buyback);
  const gift = hediyeCoz(v.gift);
  if (price === undefined || price === SAKAT || chainFee === SAKAT || buyback === SAKAT || gift === SAKAT) return undefined;
  const odds = v.odds.map(oranCoz);
  if (odds.some(o => o === undefined)) return undefined;
  return {
    id: v.id,
    name: v.name,
    blurb: v.blurb,
    price,
    ...(chainFee ? { chainFee } : {}),
    ...(buyback ? { buyback } : {}),
    odds: odds as PaketOrani[],
    ...(gift ? { gift } : {}),
  };
};

export const bakiyeCoz = (v: unknown): PaketBakiyesi | undefined => {
  if (!nesne(v)) return undefined;
  const gold = ops(v.gold, tamSayi);
  const h2oCenti = ops(v.h2oCenti, tamSayi);
  const keyUnits = ops(v.keyUnits, tamSayi);
  if (gold === SAKAT || h2oCenti === SAKAT || keyUnits === SAKAT) return undefined;
  return {
    ...(gold !== undefined ? { gold } : {}),
    ...(h2oCenti !== undefined ? { h2oCenti } : {}),
    ...(keyUnits !== undefined ? { keyUnits } : {}),
  };
};

/**
 * `GET /sk/wallet` → paket ekranının iki alanı. RN çözücüsü ayrı ve opsiyonel kalır: cüzdan
 * gövdesinin başka bir alanı değişirse paket bakiyesi düşmez. (iOS Blok 455'ten beri gövdenin
 * tamamını `SKCuzdanDurumuDTO`ya `try?` ile çözer — orada sakat bir başka alan bakiyeyi de düşürür.)
 * Okunan alanlardan biri sakatsa tümü düşer (iOS `try?` decode).
 */
const hareketKalemiCoz = (v: unknown): CuzdanHareketi['items'][number] | undefined =>
  nesne(v) && dize(v.itemCode) && tamSayi(v.quantity) ? { itemCode: v.itemCode, quantity: v.quantity } : undefined;

/**
 * Tek geçmiş satırı (RN Blok 364). `kind` + `createdAt` (ISO) zorunlu; `usdCents` · `gold` tam sayı
 * zorunlu (Server her alanı gönderir — eksik alan 0 SAYILMAZ, satır düşer); `items` dizi, her kalem
 * `{itemCode, quantity}`. Tek bozuk alan satırı düşürür; `cuzdanCoz` o zaman gövdeyi düşürür.
 */
export const hareketCoz = (v: unknown): CuzdanHareketi | undefined => {
  if (!nesne(v) || !dize(v.kind) || !tamSayi(v.usdCents) || !tamSayi(v.gold)) return undefined;
  const ms = an(v.createdAt);
  if (ms === undefined || ms === SAKAT || !dize(v.createdAt)) return undefined;
  if (v.items !== undefined && v.items !== null && !Array.isArray(v.items)) return undefined;
  const kalemler = (Array.isArray(v.items) ? v.items : []).map(hareketKalemiCoz);
  if (kalemler.some(k => k === undefined)) return undefined;
  return {
    kind: v.kind,
    usdCents: v.usdCents,
    gold: v.gold,
    items: kalemler as CuzdanHareketi['items'],
    createdAt: v.createdAt,
  };
};

/** `activity` yok/null → undefined (eski Server: okunamadı, boş liste UYDURULMAZ); dizi değil ya da bozuk satır → SAKAT. */
const hareketListesiCoz = (v: unknown): CuzdanHareketi[] | undefined | typeof SAKAT => {
  if (v === undefined || v === null) return undefined;
  if (!Array.isArray(v)) return SAKAT;
  const satirlar = v.map(hareketCoz);
  return satirlar.some(s => s === undefined) ? SAKAT : (satirlar as CuzdanHareketi[]);
};

export const cuzdanCoz = (v: unknown): PaketCuzdani | undefined => {
  if (!nesne(v)) return undefined;
  const balances = v.balances === undefined || v.balances === null ? undefined : bakiyeCoz(v.balances);
  if (v.balances !== undefined && v.balances !== null && balances === undefined) return undefined;
  const keysEarnable = ops(v.keysEarnable, (x): x is boolean => typeof x === 'boolean');
  if (keysEarnable === SAKAT) return undefined;
  // RN Blok 364 (KARAR 115 S4): `activity` add-only — Server Blok 361 gönderir, eski Server göndermez.
  const activity = hareketListesiCoz(v.activity);
  if (activity === SAKAT) return undefined;
  return {
    ...(balances ? { balances } : {}),
    ...(keysEarnable !== undefined ? { keysEarnable } : {}),
    ...(activity !== undefined ? { activity } : {}),
  };
};

const odulCoz = (v: unknown): PaketOdulu | undefined => {
  if (!nesne(v) || !dize(v.type)) return undefined;
  const alanlar = {
    copy: ops(v.copy, tamSayi),
    boost: ops(v.boost, tamSayi),
    cosmeticId: ops(v.cosmeticId, dize),
    name: ops(v.name, dize),
    kind: ops(v.kind, dize),
    serial: ops(v.serial, tamSayi),
    season: ops(v.season, tamSayi),
  };
  if (Object.values(alanlar).some(a => a === SAKAT)) return undefined;
  return {
    type: v.type,
    ...Object.fromEntries(Object.entries(alanlar).filter(([, a]) => a !== undefined)),
  } as PaketOdulu;
};

const zarCoz = (v: unknown): PaketZari | undefined | typeof SAKAT => {
  if (v === undefined || v === null) return undefined;
  if (!nesne(v)) return SAKAT;
  const bps = ops(v.bps, tamSayi);
  const nonce = ops(v.nonce, tamSayi);
  const seedHash = ops(v.seedHash, dize);
  if (bps === SAKAT || nonce === SAKAT || seedHash === SAKAT) return SAKAT;
  return {
    ...(bps !== undefined ? { bps } : {}),
    ...(nonce !== undefined ? { nonce } : {}),
    ...(seedHash !== undefined ? { seedHash } : {}),
  };
};

export const acilisCoz = (v: unknown): PaketAcilisi | undefined => {
  if (!nesne(v) || !dize(v.id) || !dize(v.packId) || !dize(v.currency)) return undefined;
  const reward = odulCoz(v.reward);
  if (!reward) return undefined;
  const alanlar = {
    rarity: ops(v.rarity, dize),
    oddsId: ops(v.oddsId, dize),
    price: ops(v.price, tamSayi),
    roll: zarCoz(v.roll),
    buybackUntil: an(v.buybackUntil),
    buybackAmount: ops(v.buybackAmount, tamSayi),
    soldBackAt: an(v.soldBackAt),
    createdAt: an(v.createdAt),
    gift: ops(v.gift, (x): x is boolean => typeof x === 'boolean'),
  };
  if (Object.values(alanlar).some(a => a === SAKAT)) return undefined;
  return {
    id: v.id,
    packId: v.packId,
    currency: v.currency,
    reward,
    ...Object.fromEntries(Object.entries(alanlar).filter(([, a]) => a !== undefined)),
  } as PaketAcilisi;
};

/**
 * Liste iki biçimde okunur: çıplak dizi (§4.3) ya da sarmal
 * (`packs` · `openings` · `items`) — iOS `SKPaketListesi`. Tek bozuk kayıt
 * listeyi düşürür (`undefined`).
 */
export const listeCoz = <T>(v: unknown, coz: (x: unknown) => T | undefined): T[] | undefined => {
  const dizi = Array.isArray(v)
    ? v
    : nesne(v)
      ? ((Array.isArray(v.packs) && v.packs) || (Array.isArray(v.openings) && v.openings) || (Array.isArray(v.items) && v.items) || undefined)
      : undefined;
  if (!dizi) return undefined;
  const ogeler = dizi.map(coz);
  return ogeler.some(o => o === undefined) ? undefined : (ogeler as T[]);
};

export const acCevabiCoz = (v: unknown): PaketAcCevabi | undefined => {
  if (!nesne(v)) return undefined;
  const opening = acilisCoz(v.opening);
  if (!opening) return undefined;
  const balances = v.balances === undefined || v.balances === null ? undefined : bakiyeCoz(v.balances);
  return { opening, ...(balances ? { balances } : {}) };
};

export const geriSatCevabiCoz = (v: unknown): PaketGeriSatCevabi | undefined => {
  if (!nesne(v) || !tamSayi(v.refund) || !dize(v.currency)) return undefined;
  const balances = v.balances === undefined || v.balances === null ? undefined : bakiyeCoz(v.balances);
  return { refund: v.refund, currency: v.currency, ...(balances ? { balances } : {}) };
};

// ── Türetilmiş kurallar ──────────────────────────────────────────────────

/**
 * Sunucunun fiyat verdiği paralar — fiyatı olmayan para seçilmez. KEYS yalnız
 * katalog `keys` verdiğinde listede (KARAR 55 c; iOS `SKPaketDTO.paralar` süzgeci).
 */
export const paketParalari = (p: Paket): PaketParasi[] => PAKET_PARALARI.filter(para => p.price[para] !== undefined);

/** Bu paradaki toplam bedel (fiyat + zincir ücreti) — sunucunun düştüğü tutar (iOS `bedel`). */
export const paketBedeli = (p: Paket, para: PaketParasi): number | undefined => {
  const f = p.price[para];
  return f === undefined ? undefined : f + (p.chainFee?.[para] ?? 0);
};

/** Hediye düğmesi yalnız sunucu "açılabilir" dediğinde (iOS `hediyeAcilabilir`). */
export const hediyeAcilabilir = (p: Paket): boolean => p.gift?.available === true;

/** Geri alım açık mı — süre SUNUCUNUN verdiği an (iOS `geriAlimAcik`). */
export const geriAlimAcik = (a: PaketAcilisi, simdiMs: number): boolean =>
  a.soldBackAt === undefined && a.buybackUntil !== undefined && a.buybackAmount !== undefined && simdiMs < a.buybackUntil;

export const bakiyeDegeri = (b: PaketBakiyesi | undefined, para: PaketParasi): number | undefined =>
  para === 'gold' ? b?.gold : para === 'h2o' ? b?.h2oCenti : b?.keyUnits;

// ── Hatalar (iOS `SKPaketHatasi`) ────────────────────────────────────────

export type PaketHatasi =
  | { tur: 'yetersiz'; para: PaketParasi } // 409 INSUFFICIENT_GOLD · INSUFFICIENT_H2O · INSUFFICIENT_KEYS
  /**
   * 409 PACK_CURRENCY_CLOSED (KARAR 55 d) — sunucunun kendi cümlesi, iki dilde
   * (`details.en/tr`; yoksa `message` = EN). İkisi de yoksa tablodaki birebir
   * kopya (Server `paket.service.ts` `keysKapali()`; iOS `.paraKapali`).
   */
  | { tur: 'paraKapali'; en?: string; tr?: string }
  | { tur: 'hediyeKullanildi' } // 409 GIFT_PACK_USED
  | { tur: 'hediyeYalnizKozmetik' } // 400 GIFT_PACK_COSMETIC_ONLY
  | { tur: 'geriAlimKapali' } // 409 BUYBACK_CLOSED · 404 OPENING_NOT_FOUND
  | { tur: 'hesapGerekli' } // 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED
  | { tur: 'modulKapali' } // 404 · 401 (bayrak kapalı, kimlik yok)
  | { tur: 'ulasilamadi' }; // ağ, çözümleme, bilinmeyen

/**
 * Oyuncuya tek satır — anahtar EN+TR tablosunda (`dil/`). `sk.paket.*` iOS
 * `Localizable`dan, `paket.*` iOS `SKPaket.strings`ten (Server kaynağı orada
 * dosya:satır ile yazılı). `paraKapali` yalnız ÖNEKTİR: tam cümle önek + KEYS
 * kaynak satırı (`dil.ts` `hataMetni`; Server `keysKapali()` aynı birleştirme).
 */
export const HATA_METNI: Record<string, [string, string]> = {
  'yetersiz.gold': ['sk.paket.hata.gold', 'Not enough gold for this pack.'],
  'yetersiz.h2o': ['sk.paket.hata.h2o', 'Not enough H2O for this pack.'],
  'yetersiz.keys': ['paket.hata.keys', 'Not enough KEYS for this pack.'],
  paraKapali: ['paket.hata.keysKapali', 'KEYS can\'t open packs yet.'],
  hediyeKullanildi: ['paket.hata.hediyeKullanildi', 'The gift pack is already open.'],
  hediyeYalnizKozmetik: ['paket.hata.hediyeKozmetik', 'The gift pack is a Cosmetic Pack.'],
  geriAlimKapali: ['sk.paket.hata.geriAlim', 'This item can no longer be sold back.'],
  hesapGerekli: ['sk.paket.hata.hesap', 'Connect your account with Apple or Google first.'],
  modulKapali: ['sk.paket.hata.kapali', 'Packs are not open on this server yet.'],
  ulasilamadi: ['sk.paket.hata.ag', 'Server unreachable. Nothing was charged.'],
};

export const hataAnahtari = (h: PaketHatasi): [string, string] =>
  HATA_METNI[h.tur === 'yetersiz' ? `yetersiz.${h.para}` : h.tur];

/**
 * KEYS'in kaynağını söyleyen TEK satır (KARAR 55 e–f; rol kuralı: KEYS harcayan
 * her yüzeyde aynı). Server `sk-forge/engel.rules.ts` `keysKaynakSatiri(keysEarnable)`
 * — iki hâl, `/sk/wallet keysEarnable` (iOS `SKPaketMetin.keysKaynak`).
 */
export const KEYS_KAYNAK_METNI: Record<'kazanilir' | 'kazanilmaz', [string, string]> = {
  kazanilir: ['paket.keys.kaynak.kazanilir', 'KEYS are earned only from Craft ranking at the daily cutoff; they can\'t be bought.'],
  kazanilmaz: ['paket.keys.kaynak.kazanilmaz', 'Craft ranking doesn\'t pay KEYS yet; KEYS can\'t be bought.'],
};

/** Kesin cevap mı — kesinse bekleyen `openingId` düşer (ağ hatasında KALIR). */
export const hataKesin = (h: PaketHatasi): boolean => h.tur !== 'ulasilamadi';

/**
 * Katalog bayatladı mı — sunucu "bu para/hediye artık yok" dediyse liste
 * yeniden okunur (sütun ya da hediye düğmesi kendiliğinden kalkar; iOS `katalogBayat`).
 */
export const katalogBayat = (h: PaketHatasi): boolean => h.tur === 'paraKapali' || h.tur === 'hediyeKullanildi';

/** `apiClient` hatası (`ApiError`: `{status?, code?, message?, details?}`). */
export type IstemciHatasi = { status?: number; code?: string; message?: string; details?: unknown };

/**
 * `apiClient` hatası → paket hatası. Server gövdesi `{status, message, code, details?}`
 * (`core/middlewares/error.ts`; Server Blok 125 / KARAR 85: `details` yalnız "istemciye
 * açık" hatada yazılır — PACK_CURRENCY_CLOSED `{currency, en, tr}` düz). Okuma sırası iOS
 * `sinifla` ile aynı: `details.en` ?? `message`, `details.tr`; istemci kopyası yalnız yedek.
 */
export const hataSinifla = (e: IstemciHatasi | undefined): PaketHatasi => {
  const status = e?.status;
  const code = e?.code;
  if (status === 409 && code === 'INSUFFICIENT_GOLD') return { tur: 'yetersiz', para: 'gold' };
  if (status === 409 && code === 'INSUFFICIENT_H2O') return { tur: 'yetersiz', para: 'h2o' };
  if (status === 409 && code === 'INSUFFICIENT_KEYS') return { tur: 'yetersiz', para: 'keys' };
  if (status === 409 && code === 'PACK_CURRENCY_CLOSED') {
    const ayrinti = e?.details;
    const mesaj = e?.message;
    const d = nesne(ayrinti) ? ayrinti : undefined;
    const en = dize(d?.en) ? d.en : dize(mesaj) ? mesaj : undefined;
    const tr = dize(d?.tr) ? d.tr : undefined;
    return { tur: 'paraKapali', ...(en !== undefined ? { en } : {}), ...(tr !== undefined ? { tr } : {}) };
  }
  if (status === 409 && code === 'GIFT_PACK_USED') return { tur: 'hediyeKullanildi' };
  if (status === 400 && code === 'GIFT_PACK_COSMETIC_ONLY') return { tur: 'hediyeYalnizKozmetik' };
  if (status === 409 && code === 'BUYBACK_CLOSED') return { tur: 'geriAlimKapali' };
  if ((status === 409 && code === 'ACCOUNT_REQUIRED') || (status === 403 && code === 'ACCOUNT_LINK_REQUIRED')) {
    return { tur: 'hesapGerekli' };
  }
  if (status === 404 && code === 'OPENING_NOT_FOUND') return { tur: 'geriAlimKapali' };
  if (status === 404 || status === 401) return { tur: 'modulKapali' };
  return { tur: 'ulasilamadi' };
};
