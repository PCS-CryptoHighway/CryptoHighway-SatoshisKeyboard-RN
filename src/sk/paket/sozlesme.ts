/**
 * SK PACKS sözleşmesi (A-24; iOS `SK/Paket/SKPaketServisi.swift` @ origin/sk 4e6228de).
 *
 * Server `sk` · `features/sk/sk.kimlikli.route.ts` (M2 · S2-c, bayrak
 * `SK_PACKS_ENABLED`, KAPALI DOĞAR → kapalıyken her uç 404):
 *
 *   GET  /sk/packs                        → çıplak dizi: paketler + ORANLAR
 *   POST /sk/packs/open                   → {opening, balances} (201 yeni · 200 aynı openingId)
 *   POST /sk/packs/:openingId/sell-back   → {refund, currency, balances}
 *   GET  /sk/packs/openings?cursor        → çıplak dizi (20'lik keyset)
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

// ── Uçlar (tek kaynak: servis bu tablodan çağırır, sözleşme testi bunu ölçer) ──

export const PAKET_BAYRAGI = 'SK_PACKS_ENABLED';

export const UCLAR = {
  liste: { yontem: 'GET', yol: '/sk/packs' },
  ac: { yontem: 'POST', yol: '/sk/packs/open' },
  geriSat: { yontem: 'POST', yol: '/sk/packs/{openingId}/sell-back' },
  defter: { yontem: 'GET', yol: '/sk/packs/openings' },
} as const;

export const geriSatYolu = (openingId: string) =>
  UCLAR.geriSat.yol.replace('{openingId}', encodeURIComponent(openingId));

// ── Para ─────────────────────────────────────────────────────────────────

/** Paket parası. KEYS sütunu YOK (iOS §9 D8: yapılmamış şey görünmez; M3). */
export const PAKET_PARALARI = ['gold', 'h2o'] as const;
export type PaketParasi = (typeof PAKET_PARALARI)[number];

export const paraOku = (v: unknown): PaketParasi | undefined => {
  const s = typeof v === 'string' ? v.toLowerCase() : '';
  return (PAKET_PARALARI as readonly string[]).includes(s) ? (s as PaketParasi) : undefined;
};

/** Sayı biçimi uygulamanın dilinde (iOS `.formatted` gruplaması). */
const sayi = (n: number, dil: string, kesir: number) =>
  n.toLocaleString(dil === 'tr' ? 'tr-TR' : 'en-US', {
    minimumFractionDigits: kesir,
    maximumFractionDigits: kesir,
    useGrouping: true,
  });

/** Sunucu birimi → oyuncu metni (iOS `SKPaketParasi.metin`). Gold tam sayı, H2O centi. */
export const paraMetni = (para: PaketParasi, miktar: number, dil: string): string => {
  if (para === 'gold') return `${sayi(miktar, dil, 0)} gold`;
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

/** 5 500 → "55%" · 450 → "4.5%" · 50 → "0.5%" (prototip `toFixed` kuralı). */
export const yuzde = (bps: number, dil: string): string =>
  `${sayi(bps / 100, dil, bps % 100 === 0 ? 0 : 1)}%`;

export const oranToplami = (oranlar: readonly PaketOrani[]): number =>
  oranlar.reduce((t, o) => t + o.weightBps, 0);

// ── Tel tipleri ──────────────────────────────────────────────────────────

export type ParaDegeri = { gold?: number; h2o?: number };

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
};

/** `balances` = `/sk/wallet` §4.5 biçimi: `{usdCents, gold, h2oCenti}`. */
export type PaketBakiyesi = { gold?: number; h2oCenti?: number };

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
    okunan: ['id', 'name', 'blurb', 'price', 'chainFee', 'buyback', 'odds'],
    // Server-3 S2-k: hediye Cosmetic paketi (`{available, valueGold, buyback}|null`).
    // iOS `SKPaketDTO` de okumuyor; hediye açılışı iki istemcide de yok (parite).
    okunmayan: ['gift'] as string[],
  },
  oran: { okunan: ['id', 'label', 'weightBps', 'rarity'], okunmayan: [] as string[] },
  acilis: {
    okunan: ['id', 'packId', 'currency', 'reward', 'rarity', 'oddsId', 'price', 'roll',
      'buybackUntil', 'buybackAmount', 'soldBackAt', 'createdAt'],
    // iOS `SKPaketAcilisiDTO` de okumuyor: ücret ekranda paketin `chainFee`inden,
    // kozmetik zarı defterde gösterilmiyor (ana zar yeterli). `gift` (Server-3
    // S2-k): hediye açılışı mı — iki istemci de hediye açmıyor (parite).
    okunmayan: ['chainFee', 'cosmeticRoll', 'gift'],
  },
  // `keyUnits` (Server-3 S2-k: KEYS × 1e8; KEYS ile paket açma) — iOS paket ekranı
  // da okumuyor, KEYS parası iki istemcide de yok (parite; DURUM açık bulgu).
  bakiye: { okunan: ['gold', 'h2oCenti'], okunmayan: ['usdCents', 'keyUnits'] },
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
  if (gold === SAKAT || h2o === SAKAT) return SAKAT;
  return { ...(gold !== undefined ? { gold } : {}), ...(h2o !== undefined ? { h2o } : {}) };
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
  if (price === undefined || price === SAKAT || chainFee === SAKAT || buyback === SAKAT) return undefined;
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
  };
};

export const bakiyeCoz = (v: unknown): PaketBakiyesi | undefined => {
  if (!nesne(v)) return undefined;
  const gold = ops(v.gold, tamSayi);
  const h2oCenti = ops(v.h2oCenti, tamSayi);
  if (gold === SAKAT || h2oCenti === SAKAT) return undefined;
  return { ...(gold !== undefined ? { gold } : {}), ...(h2oCenti !== undefined ? { h2oCenti } : {}) };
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

/** Sunucunun fiyat verdiği paralar — fiyatı olmayan para seçilmez. */
export const paketParalari = (p: Paket): PaketParasi[] => PAKET_PARALARI.filter(para => p.price[para] !== undefined);

/** Geri alım açık mı — süre SUNUCUNUN verdiği an (iOS `geriAlimAcik`). */
export const geriAlimAcik = (a: PaketAcilisi, simdiMs: number): boolean =>
  a.soldBackAt === undefined && a.buybackUntil !== undefined && a.buybackAmount !== undefined && simdiMs < a.buybackUntil;

export const bakiyeDegeri = (b: PaketBakiyesi | undefined, para: PaketParasi): number | undefined =>
  para === 'gold' ? b?.gold : b?.h2oCenti;

// ── Hatalar (iOS `SKPaketHatasi`) ────────────────────────────────────────

export type PaketHatasi =
  | { tur: 'yetersiz'; para: PaketParasi } // 409 INSUFFICIENT_GOLD · INSUFFICIENT_H2O
  | { tur: 'geriAlimKapali' } // 409 BUYBACK_CLOSED · 404 OPENING_NOT_FOUND
  | { tur: 'hesapGerekli' } // 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED
  | { tur: 'modulKapali' } // 404 · 401 (bayrak kapalı, kimlik yok)
  | { tur: 'ulasilamadi' }; // ağ, çözümleme, bilinmeyen

/** Oyuncuya tek satır — anahtar EN+TR tablosunda (`dil/`). */
export const HATA_METNI: Record<string, [string, string]> = {
  'yetersiz.gold': ['sk.paket.hata.gold', 'Not enough gold for this pack.'],
  'yetersiz.h2o': ['sk.paket.hata.h2o', 'Not enough H2O for this pack.'],
  geriAlimKapali: ['sk.paket.hata.geriAlim', 'This item can no longer be sold back.'],
  hesapGerekli: ['sk.paket.hata.hesap', 'Link your account to open packs.'],
  modulKapali: ['sk.paket.hata.kapali', 'Packs are not open on this server yet.'],
  ulasilamadi: ['sk.paket.hata.ag', 'Server unreachable. Nothing was charged.'],
};

export const hataAnahtari = (h: PaketHatasi): [string, string] =>
  HATA_METNI[h.tur === 'yetersiz' ? `yetersiz.${h.para}` : h.tur];

/** Kesin cevap mı — kesinse bekleyen `openingId` düşer (ağ hatasında KALIR). */
export const hataKesin = (h: PaketHatasi): boolean => h.tur !== 'ulasilamadi';

/** `apiClient` hatası (`{status?, code?}`) → paket hatası. Server gövdesi `{status, message, code}`. */
export const hataSinifla = (e: { status?: number; code?: string } | undefined): PaketHatasi => {
  const status = e?.status;
  const code = e?.code;
  if (status === 409 && code === 'INSUFFICIENT_GOLD') return { tur: 'yetersiz', para: 'gold' };
  if (status === 409 && code === 'INSUFFICIENT_H2O') return { tur: 'yetersiz', para: 'h2o' };
  if (status === 409 && code === 'BUYBACK_CLOSED') return { tur: 'geriAlimKapali' };
  if ((status === 409 && code === 'ACCOUNT_REQUIRED') || (status === 403 && code === 'ACCOUNT_LINK_REQUIRED')) {
    return { tur: 'hesapGerekli' };
  }
  if (status === 404 && code === 'OPENING_NOT_FOUND') return { tur: 'geriAlimKapali' };
  if (status === 404 || status === 401) return { tur: 'modulKapali' };
  return { tur: 'ulasilamadi' };
};
