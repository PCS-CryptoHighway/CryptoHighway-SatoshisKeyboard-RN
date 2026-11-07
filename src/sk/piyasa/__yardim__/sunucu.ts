/**
 * YALNIZ TEST: sunucu yanıtı kurucuları (A-25). Ürün kodu bu dosyayı içe
 * aktarmaz (`kalabalik` nöbeti ve `sozlesme.test` bunu da ölçer).
 *
 * Her kurucu Server'ın gönderdiği ŞEKLİ verir (tipler `tipler.ts`ten, o da
 * Server'la sözleşme testinde eşlenir); değerler testin kendi senaryosudur.
 * Kalabalık üretmez: boş kurucular boştur.
 */
import type {
  Balina,
  BenimDurumum,
  Board,
  Defter,
  Enstruman,
  KlavyeOzeti,
  LansmanDetayi,
  LansmanKarti,
  Pozisyon,
} from '../tipler';
import type { PiyasaServisi } from '../servis';
import { PiyasaIstekHatasi } from '../servis';

export const kart = (p: Partial<LansmanKarti> = {}): LansmanKarti => ({
  id: 'L1',
  ticker: 'HASH',
  name: 'Hash Coin',
  glyph: 1,
  mine: false,
  status: 'bonding',
  launchedAt: '2026-10-01T07:00:00.000Z',
  lastTradeAt: '2026-10-01T07:00:00.000Z',
  priceUsd: 0.0000345,
  marketCapUsd: 34500,
  graduation: 0.25,
  change5m: 0,
  holders: 1,
  volumeUsd: 1000,
  antiSniper: true,
  vestPct: 0,
  trades: 1,
  ...p,
});

export const detay = (p: Partial<LansmanDetayi> = {}): LansmanDetayi => ({
  ...kart(),
  creatorIsYou: false,
  curve: {
    priceUsd: 0.0000345,
    marketCapUsd: 34500,
    raisedUsd: 1000,
    graduationUsd: 4000,
    graduation: 0.25,
    graduated: false,
    feeBpsNow: 100,
    supply: 1e9,
  },
  candles: [],
  tape: [],
  rug: { ruggedAt: null, drop: 0 },
  graduatedAt: null,
  expiredAt: null,
  bag: null,
  creatorFees: null,
  replay: { dbTrades: 1, streamLength: null },
  ...p,
});

export const enstruman = (p: Partial<Enstruman> = {}): Enstruman => ({
  id: 'L1',
  ticker: 'HASH',
  name: 'Hash Coin',
  glyph: 1,
  status: 'ACTIVE',
  priceUsd: 0.0000345,
  marketCapUsd: 34500,
  change1h: 0,
  volumeUsd: 1000,
  openOrders: 0,
  bestBid: null,
  bestAsk: null,
  emptyBook: true,
  myOpenOrders: 0,
  myPosition: false,
  ...p,
});

export const bosDefter = (inst = 'L1'): Defter => ({
  instrument: inst,
  ticker: 'HASH',
  bids: [],
  asks: [],
  curvePriceUsd: 0.0000345,
  bestBid: null,
  bestAsk: null,
  spread: null,
  empty: true,
  openOrders: 0,
});

export const bosBenim = (inst = 'L1'): BenimDurumum => ({ instrument: inst, bag: null, openOrders: [], position: null, markPrice: 0.0000345 });

export const bosBoard = (): Board => ({ day: '2026-10-01', rows: [], me: null });

export const pozisyon = (p: Partial<Pozisyon> = {}): Pozisyon => ({
  id: 'P1',
  instrument: 'L1',
  side: 'long',
  marginUsd: 500,
  leverage: 1,
  qty: 100,
  entry: 0.0000345,
  liq: 0.000003,
  gold: 1,
  status: 'OPEN',
  openedAt: '2026-10-01T07:00:00.000Z',
  closedAt: null,
  closePrice: null,
  pnlUsd: null,
  markPrice: 0.0000345,
  unrealizedUsd: 0,
  keyboard: klavye(),
  closeReason: null,
  ...p,
});

/** Terminalin `KlavyeOzeti` şekli; varsayılan = varsayılan yuva (Standard, 1,0x, `id: null`). */
export const klavye = (k: Partial<KlavyeOzeti> = {}): KlavyeOzeti => ({
  id: null,
  name: "Satoshi's Keyboard Standard +0",
  tier: 'standard',
  plus: 0,
  leverage: 1,
  serial: null,
  legend: false,
  trialEndsAt: null,
  ...k,
});

export const balina = (p: Partial<Balina> = {}): Balina => ({
  at: '2026-10-01T07:00:00.000Z',
  kind: 'trade',
  sizeUsd: 5000,
  priceBefore: 0.00003,
  priceAfter: 0.000036,
  movePct: 0.2,
  ...p,
});

export const hata = (status: number, code?: string) => ({ status, code, message: code ?? 'x' });

type Uc<K extends keyof PiyasaServisi> = jest.Mock<ReturnType<PiyasaServisi[K]>, Parameters<PiyasaServisi[K]>>;
export type SunucuIkizi = { [K in keyof PiyasaServisi]: Uc<K> };

/** Ucun imzasını taşıyan `jest.fn` (parametreler servisin kendi tipinden). */
const uc = <K extends keyof PiyasaServisi>(_ad: K, f: (...a: Parameters<PiyasaServisi[K]>) => ReturnType<PiyasaServisi[K]>): Uc<K> =>
  jest.fn(f);

/**
 * Sunucu ikizi: her uç `jest.fn`; varsayılan BOŞ piyasa (kimse lansman yapmamış).
 * Test ihtiyacı kadarını değiştirir.
 */
export const sunucuKur = (): SunucuIkizi => ({
  lansmanAkisi: uc('lansmanAkisi', async () => ({ windowMs: 90 * 60_000, launches: [] })),
  lansmanAc: uc('lansmanAc', async () => detay({ mine: true, creatorIsYou: true })),
  lansmanDetayi: uc('lansmanDetayi', async id => detay({ id })),
  islem: uc('islem', async () => ({
    tradeId: 'T1',
    seq: 1,
    side: 'buy' as const,
    kind: 'trade',
    tokens: 10,
    quoteUsd: 250,
    feeUsd: 2.5,
    priceBefore: 1,
    priceAfter: 1.1,
    rug: false,
    status: 'ACTIVE' as const,
  })),
  ucretTalepEt: uc('ucretTalepEt', async () => ({ claimId: 'C1', amountUsd: 3, day: '2026-10-01', claimedAt: '2026-10-01T07:00:00.000Z' })),
  enstrumanlar: uc('enstrumanlar', async () => ({ instruments: [] })),
  defter: uc('defter', async inst => bosDefter(inst)),
  emirVer: uc('emirVer', async () => {
    throw new PiyasaIstekHatasi('bakiyeYok', 409);
  }),
  emirIptal: uc('emirIptal', async () => {
    throw new PiyasaIstekHatasi('emirAcikDegil', 409);
  }),
  pozisyonAc: uc('pozisyonAc', async () => pozisyon()),
  pozisyonKapat: uc('pozisyonKapat', async () => pozisyon({ status: 'CLOSED', pnlUsd: 12 })),
  pozisyonlar: uc('pozisyonlar', async () => ({ positions: [] })),
  serit: uc('serit', async inst => ({ instrument: inst, rows: [] })),
  balinalar: uc('balinalar', async inst => ({ instrument: inst, windowMs: 30 * 60_000, whales: [] })),
  board: uc('board', async () => bosBoard()),
  benimDurumum: uc('benimDurumum', async inst => bosBenim(inst)),
  // Piyasa geçmişi (X41): bugün hiçbir piyasa ekranı çağırmaz (iOS'ta yalnız Train dersleri); ikiz boş geçmiş verir.
  klines: uc('klines', async () => []),
  markKlines: uc('markKlines', async () => []),
});
