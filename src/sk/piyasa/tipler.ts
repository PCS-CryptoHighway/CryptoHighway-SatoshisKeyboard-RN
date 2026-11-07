/**
 * `/sk/launch/*` + `/sk/manip/*` sözleşmesi — RN tarafı (A-25).
 *
 * Her tip Server `sk` `src/features/sk-piyasa/{piyasa,manip}.service.ts`
 * dönüş tiplerinin birebir karşılığıdır (iOS `SKPiyasaServisi.swift` DTO'ları
 * aynı sözleşmeyi taşır). Elle değil, testle eşlenir:
 * `__tests__/sozlesme.test.ts` bu dosyayı ve `sozlesme/server.json`u AYNI
 * şekil okuyucusuyla okur (`sozlesme/sekil.js`), fark varsa kırmızı.
 *
 * ⚠ İstemcide para matematiği YOK: bu tiplerin her sayısı sunucudan gelir,
 *   ekran yalnız çizer. Kalabalık, balina, defter derinliği, holders artışı
 *   istemcide ÜRETİLMEZ (DERSLER KARAR 29; plan §0.3 "kurgusal piyasa yapıcı YOK").
 */

// ── Ortak değer kümeleri ────────────────────────────────────────────────

/** Lansman kartının durumu (Server `launchpad.rules.ts › TokenStatus`). */
export type TokenDurumu = 'new' | 'pumping' | 'dumping' | 'bonding' | 'graduated' | 'rugged' | 'expired';

/**
 * Manipulation enstrümanının durumu — Prisma `SkTokenLaunchDurumu`, BÜYÜK harf.
 * ⚠ Lansman kartının `TokenDurumu`yla AYNI küme değil (ölçüldü, Server `sk` @ 07838f36).
 */
export type EnstrumanDurumu = 'ACTIVE' | 'GRADUATED' | 'RUGGED' | 'EXPIRED';

export type EmirDurumu = 'OPEN' | 'FILLED' | 'CANCELLED';
export type PozisyonDurumu = 'OPEN' | 'CLOSED' | 'LIQUIDATED';
export type IslemYonu = 'buy' | 'sell';
export type EmirYonu = 'BUY' | 'SELL';
export type PozisyonYonu = 'long' | 'short';

// ── Token Launch ────────────────────────────────────────────────────────

export interface LansmanKarti {
  id: string;
  ticker: string;
  name: string;
  glyph: number;
  mine: boolean;
  status: TokenDurumu;
  launchedAt: string;
  lastTradeAt: string;
  priceUsd: number;
  marketCapUsd: number;
  /** 0…1, eğrinin dolma oranı. */
  graduation: number;
  change5m: number;
  /** Gerçek elde tutan hesap sayısı (Server `sahipSayilari`); istemci artırmaz. */
  holders: number;
  volumeUsd: number;
  antiSniper: boolean;
  vestPct: number;
  trades: number;
}

export interface Egri {
  priceUsd: number;
  marketCapUsd: number;
  raisedUsd: number;
  graduationUsd: number;
  graduation: number;
  graduated: boolean;
  feeBpsNow: number;
  supply: number;
}

/** Saniye (UTC), dakika hizalı — lightweight-charts mum biçimi. */
export interface Mum {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

/** Gerçek işlem; AD YOK (`mine` yalnız kendi satırın). */
export interface LansmanIslemi {
  seq: number;
  at: string;
  side: IslemYonu;
  /** `dev · trade · rug · position-open · position-close · liquidation · book` */
  kind: string;
  quoteUsd: number;
  tokens: number;
  price: number;
  mine: boolean;
}

export interface Canta {
  amount: number;
  devAmount: number;
  costUsd: number;
  valueIfSoldNowUsd: number;
  pnlUsd: number;
}

export interface KurucuUcreti {
  unpaidUsd: number;
  totalUsd: number;
  claimedToday: boolean;
}

export interface LansmanDetayi extends LansmanKarti {
  creatorIsYou: boolean;
  curve: Egri;
  candles: Mum[];
  /** Son 60 gerçek işlem, en eski başta. */
  tape: LansmanIslemi[];
  rug: { ruggedAt: string | null; drop: number };
  graduatedAt: string | null;
  expiredAt: string | null;
  bag: Canta | null;
  creatorFees: KurucuUcreti | null;
  replay: { dbTrades: number; streamLength: number | null };
}

export interface LansmanAkisi {
  windowMs: number;
  launches: LansmanKarti[];
}

export interface IslemSonucu {
  tradeId: string;
  seq: number;
  side: IslemYonu;
  kind: string;
  tokens: number;
  quoteUsd: number;
  feeUsd: number;
  priceBefore: number;
  priceAfter: number;
  rug: boolean;
  status: EnstrumanDurumu;
}

export interface UcretTalebi {
  claimId: string;
  amountUsd: number;
  day: string;
  claimedAt: string;
}

// ── Manipulation ────────────────────────────────────────────────────────

export interface Enstruman {
  id: string;
  ticker: string;
  name: string;
  glyph: number;
  status: EnstrumanDurumu;
  priceUsd: number;
  marketCapUsd: number;
  change1h: number;
  volumeUsd: number;
  openOrders: number;
  bestBid: number | null;
  bestAsk: number | null;
  /** Defterde tek gerçek emir bile yok. */
  emptyBook: boolean;
  myOpenOrders: number;
  myPosition: boolean;
}

export interface Enstrumanlar {
  instruments: Enstruman[];
}

export interface DefterKademesi {
  price: number;
  size: number;
  orders: number;
}

/** Yalnız GERÇEK açık limit emirleri; kimse yoksa `bids`/`asks` boş, `empty: true`. */
export interface Defter {
  instrument: string;
  ticker: string;
  bids: DefterKademesi[];
  asks: DefterKademesi[];
  curvePriceUsd: number;
  bestBid: number | null;
  bestAsk: number | null;
  spread: number | null;
  empty: boolean;
  openOrders: number;
}

export interface Emir {
  id: string;
  instrument: string;
  side: EmirYonu;
  price: number;
  size: number;
  filled: number;
  remaining: number;
  status: EmirDurumu;
  reservedUsd: number;
  createdAt: string;
}

export interface Dolum {
  fillId: string;
  price: number;
  qty: number;
  quoteUsd: number;
  makerOrderId: string;
}

export interface EmirSonucu {
  order: Emir;
  fills: Dolum[];
}

export interface Pozisyon {
  id: string;
  instrument: string;
  side: PozisyonYonu;
  marginUsd: number;
  leverage: number;
  qty: number;
  entry: number;
  liq: number;
  gold: number;
  status: PozisyonDurumu;
  openedAt: string;
  closedAt: string | null;
  closePrice: number | null;
  pnlUsd: number | null;
  markPrice: number | null;
  unrealizedUsd: number | null;
  /** Açılıştaki klavye (KARAR 75 b; terminalin özeti). KARAR 75'ten önceki satırda null — ad uydurulmaz. */
  keyboard: KlavyeOzeti | null;
  /** Açıkken ve KARAR 75'ten önceki satırda null. */
  closeReason: ManipKapanisSebebi | null;
}

/** Server `manip-market.rules.ts` › `MANIP_KAPANIS_SEBEPLERI` (Blok 83: taht kaybı `legend-lost`, KARAR 75 b). */
export type ManipKapanisSebebi = 'manual' | 'liquidation' | 'trial-ended' | 'legend-lost';

/** Server `sk-terminal/terminal.rules.ts` › `KlavyeOzeti` (`id: null` = varsayılan yuva). */
export interface KlavyeOzeti {
  id: string | null;
  name: string;
  tier: 'standard' | 'paragon' | 'ancient' | 'legendary' | 'ancient-legendary' | 'primal' | 'pal';
  plus: number;
  leverage: number;
  serial: number | null;
  legend: boolean;
  trialEndsAt: string | null;
}

export interface Pozisyonlar {
  positions: Pozisyon[];
}

export interface SeritSatiri {
  at: string;
  side: IslemYonu;
  kind: string;
  price: number;
  tokens: number;
  quoteUsd: number;
  venue: 'curve' | 'book';
  mine: boolean;
}

export interface Serit {
  instrument: string;
  rows: SeritSatiri[];
}

/** Pencerenin en büyük GERÇEK işlemi — kimlik yok. */
export interface Balina {
  at: string;
  kind: string;
  sizeUsd: number;
  priceBefore: number;
  priceAfter: number;
  movePct: number;
}

export interface Balinalar {
  instrument: string;
  windowMs: number;
  whales: Balina[];
}

export interface BoardSatiri {
  rank: number;
  username: string;
  pnlUsd: number;
  trades: number;
}

export interface Board {
  day: string;
  rows: BoardSatiri[];
  me: (BoardSatiri & { unranked: boolean }) | null;
}

export interface BenimDurumum {
  instrument: string;
  bag: { amount: number; devAmount: number; costUsd: number } | null;
  openOrders: Emir[];
  position: Pozisyon | null;
  markPrice: number;
}

// ── Piyasa geçmişi (RN X41 ← iOS `SKKlineMumDTO` · Blok 544 / S-P08g) ──────────
// Server `src/features/market/klines.service.ts` › `Mum` / `KlinesCevabi` ve `mark-klines.schema.ts` ›
// `markKlinesCevapSemasi`. Zamanlar epoch **ms** (Launch/Manip `Mum` saniye — AYRI kalır).

/** Server `klines.schema.ts` › `KLINE_ARALIK_MS` anahtarları (zod `z.enum(ARALIKLAR)`). */
export type KlineAraligi = '1m' | '3m' | '5m' | '15m' | '30m' | '1h' | '2h' | '4h' | '6h' | '8h' | '12h' | '1d' | '3d' | '1w';

export interface KlineMum {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  /** Mark mumunda 0 (kaynak hacim taşımaz; alan klines biçimi için durur). */
  volume: number;
  closeTime: number;
}

/** `GET /market/klines` gövdesi (`{ data }` zarfı `apiClient`te açılır): Binance spot, kapanmış mumlar + oluşan son mum. */
export interface Klines {
  symbol: string;
  interval: KlineAraligi;
  source: 'binance';
  candles: KlineMum[];
}

/** `GET /market/mark-klines` gövdesi: USDⓈ-M perp MARK mumları (P08; tasfiye tetiği mark, KARAR 40). Son mum süren saattir. */
export interface MarkKlines {
  symbol: 'BTC';
  interval: KlineAraligi;
  source: 'binance-usdm-mark';
  candles: KlineMum[];
}

