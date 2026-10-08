/**
 * `/sk/terminal/*` SÖZLEŞMESİ (A-9) — Server `sk-terminal` modülü (07838f36),
 * alan alan: `terminal.route.ts` (@openapi) · `terminal.service.ts`
 * (`pozisyonDto` · `ch13Dto` · `kapanisDto` · `pazarlar` · `kotasyon` ·
 * `islemler` · `akis` · `tahta` · `kulvar`). iOS `SKTerminalServisi.swift`
 * aynı alanları okur.
 *
 *   GET   /sk/terminal/markets                → piyasalar + besleme hâli
 *   GET   /sk/terminal/signing-key            → Ed25519 açık anahtar (503 = yok)
 *   POST  /sk/terminal/quote                  → sunucu kotasyonu
 *   POST  /sk/terminal/positions              → aç (201; aynı clientKey → 200)
 *   GET   /sk/terminal/positions              → TEK liste (SK_1 + CH_13)
 *   PATCH /sk/terminal/positions/:id/triggers → tp/sl/trail (null = kaldır)
 *   POST  /sk/terminal/positions/:id/close    → kapanış karnesi
 *   GET   /sk/terminal/trades?cursor&limit    → imzalı kayıt + ay maliyeti
 *   GET   /sk/terminal/flow                   → gerçek büyük pozisyonlar
 *
 * ŞEKİL ÇALIŞMA ANINDA DENETLENİR (A-2 kuralı): beklenen alan yoksa ya da
 * sayı sonlu değilse `SozlesmeHatasi` atılır — `as` ile susturulmaz, eksik
 * sayı 0 diye uydurulmaz. CH_13 satırında SK_1'e özgü alanlar sunucuda
 * `null`dur (`ch13Dto`); tip bunu taşır (iOS tipi taşımıyordu: CH_13 satırı
 * gelseydi bütün liste çözülemezdi).
 */

import type { KlavyeOzeti } from '../piyasa/tipler';

export class SozlesmeHatasi extends Error {
  constructor(public readonly alan: string) {
    super(`sk-terminal sözleşmesi: ${alan}`);
  }
}

type Nesne = Record<string, unknown>;

const nesne = (x: unknown, alan: string): Nesne => {
  if (!x || typeof x !== 'object' || Array.isArray(x)) throw new SozlesmeHatasi(alan);
  return x as Nesne;
};
const dizi = (x: unknown, alan: string): unknown[] => {
  if (!Array.isArray(x)) throw new SozlesmeHatasi(alan);
  return x;
};
const sayi = (o: Nesne, k: string, yol: string): number => {
  const v = o[k];
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new SozlesmeHatasi(`${yol}.${k}`);
  return v;
};
const sayiYaDaNull = (o: Nesne, k: string, yol: string): number | null => {
  const v = o[k];
  if (v === null || v === undefined) return null;
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new SozlesmeHatasi(`${yol}.${k}`);
  return v;
};
const metin = (o: Nesne, k: string, yol: string): string => {
  const v = o[k];
  if (typeof v !== 'string') throw new SozlesmeHatasi(`${yol}.${k}`);
  return v;
};
const metinYaDaNull = (o: Nesne, k: string, yol: string): string | null => {
  const v = o[k];
  if (v === null || v === undefined) return null;
  if (typeof v !== 'string') throw new SozlesmeHatasi(`${yol}.${k}`);
  return v;
};

// ── Tipler ─────────────────────────────────────────────────────────────
export type Taraf = 'long' | 'short';
export type TerminalModu = 'fun' | 'ranked';

export type PazarDTO = {
  id: string;
  symbol: string;
  name: string;
  openFeeBps: number;
  closeFeeBps: number;
  borrowPctPerHour: number;
  slippageBps: number;
  impactUsdPerBps: number;
  feed: { status: 'live' | 'offline'; ageMs: number | null; price: number | null };
};

export type ImzaAnahtariDTO = { keyId: string; publicKey: string; alg: string };

export type BataryaDTO = { gold: number; h2o: number; networkFeeH2o: number };

export type KotasyonDTO = {
  size: number;
  qty: number;
  entryPrice: number;
  openFee: number;
  impactFee: number;
  slippageUsd: number;
  closeFee: number;
  borrowPerHour: number;
  collateral: number;
  liqPrice: number;
  openCosts: number;
  leverage: number | null;
  battery: BataryaDTO | null;
  markPrice: number | null;
  priceAt: string | null;
  /** Kotasyonun klavyesi (Server `klavyeOzeti(kb)`; artı dahil). Yoksa ad kaldıraçtan türetilir. */
  keyboard?: KlavyeOzeti | null;
};

export type UcretAnlikDTO = {
  openFeeBps: number;
  closeFeeBps: number;
  borrowPctPerHour: number;
  slippageBps: number;
  impactUsdPerBps: number;
};

/** SK_1 satırı — bütün alanlar dolu. */
export type Sk1PozisyonDTO = {
  rulesVersion: 'SK_1';
  id: string;
  marketId: string;
  side: Taraf;
  mode: TerminalModu;
  leverage: number;
  marginUsd: number;
  collateralUsd: number;
  sizeUsd: number;
  qty: number;
  entryPrice: number;
  markAtOpen: number;
  openedAt: string;
  tp: number | null;
  sl: number | null;
  trailPct: number | null;
  trailAnchor: number | null;
  feeSnapshot: UcretAnlikDTO;
  costsSoFar: { open: number; impact: number; slipEntry: number };
  liqPrice: number;
  status: string;
  /** Açılıştaki klavye (Server S2-b' `satirKlavyesi`; artı dahil). Yoksa ad kaldıraçtan türetilir. */
  keyboard?: KlavyeOzeti | null;
};

/** 1.3 döneminden açık satır — SK_1 alanları sunucuda `null` (uydurma yok). */
export type Ch13PozisyonDTO = {
  rulesVersion: 'CH_13';
  id: string;
  marketId: string;
  side: Taraf;
  mode: 'classic';
  leverage: number;
  marginUsd: number;
  sizeUsd: number;
  entryPrice: number | null;
  openedAt: string;
  tp: number | null;
  sl: number | null;
  status: string;
};

export type PozisyonDTO = Sk1PozisyonDTO | Ch13PozisyonDTO;

export type MaliyetDTO = { open: number; impact: number; slippage: number; borrow: number; close: number; total: number };

export type KapanisSebebi = 'manual' | 'take-profit' | 'stop-loss' | 'trailing-stop' | 'liquidation';

export type KapaliIslemDTO = {
  id: string;
  marketId: string;
  side: Taraf;
  mode: string;
  leverage: number;
  marginUsd: number;
  sizeUsd: number;
  entryPrice: number;
  exitPrice: number;
  openedAt: string;
  closedAt: string;
  reason: string;
  payoutUsd: number;
  pnlNetUsd: number;
  pnlPct: number;
  gross: number;
  costs: MaliyetDTO;
  breakEvenMovePct: number;
  movePct: number;
  atr15m: number | null;
  signature: string | null;
  signatureKeyId: string | null;
  signatureVersion: string | null;
};

export type IslemSayfasiDTO = { items: KapaliIslemDTO[]; next: string | null; monthCostsUsd: number };

export type AkisSatiriDTO = { id: string; kind: 'open' | 'liquidation'; side: Taraf; marketId: string; sizeUsd: number; at: string };
export type AkisDTO = { items: AkisSatiriDTO[]; liq10m: { longs: number; shorts: number } };

// ── İstek gövdeleri ────────────────────────────────────────────────────
export type KotasyonIstegi = { marketId: string; side: Taraf; margin: number; mode: TerminalModu };
export type AcilisIstegi = KotasyonIstegi & {
  tp: number | null;
  sl: number | null;
  trailPct: number | null;
  clientKey: string;
};
/** Alan YOK = dokunma · `null` = kaldır · sayı = koy (Server `tetikSchema`). */
export type TetikIstegi = { tp?: number | null; sl?: number | null; trailPct?: number | null };

// ── Çözücüler ──────────────────────────────────────────────────────────
const taraf = (o: Nesne, yol: string): Taraf => {
  const s = metin(o, 'side', yol);
  if (s !== 'long' && s !== 'short') throw new SozlesmeHatasi(`${yol}.side`);
  return s;
};

export function pazarlarCoz(x: unknown): PazarDTO[] {
  return dizi(x, 'markets').map((p, i) => {
    const yol = `markets[${i}]`;
    const o = nesne(p, yol);
    const f = nesne(o.feed, `${yol}.feed`);
    const durum = metin(f, 'status', `${yol}.feed`);
    if (durum !== 'live' && durum !== 'offline') throw new SozlesmeHatasi(`${yol}.feed.status`);
    return {
      id: metin(o, 'id', yol),
      symbol: metin(o, 'symbol', yol),
      name: metin(o, 'name', yol),
      openFeeBps: sayi(o, 'openFeeBps', yol),
      closeFeeBps: sayi(o, 'closeFeeBps', yol),
      borrowPctPerHour: sayi(o, 'borrowPctPerHour', yol),
      slippageBps: sayi(o, 'slippageBps', yol),
      impactUsdPerBps: sayi(o, 'impactUsdPerBps', yol),
      feed: { status: durum, ageMs: sayiYaDaNull(f, 'ageMs', `${yol}.feed`), price: sayiYaDaNull(f, 'price', `${yol}.feed`) },
    };
  });
}

export function imzaAnahtariCoz(x: unknown): ImzaAnahtariDTO {
  const o = nesne(x, 'signing-key');
  return { keyId: metin(o, 'keyId', 'signing-key'), publicKey: metin(o, 'publicKey', 'signing-key'), alg: metin(o, 'alg', 'signing-key') };
}

export function kotasyonCoz(x: unknown): KotasyonDTO {
  const o = nesne(x, 'quote');
  const y = 'quote';
  const b = o.battery == null ? null : nesne(o.battery, 'quote.battery');
  return {
    size: sayi(o, 'size', y),
    qty: sayi(o, 'qty', y),
    entryPrice: sayi(o, 'entryPrice', y),
    openFee: sayi(o, 'openFee', y),
    impactFee: sayi(o, 'impactFee', y),
    slippageUsd: sayi(o, 'slippageUsd', y),
    closeFee: sayi(o, 'closeFee', y),
    borrowPerHour: sayi(o, 'borrowPerHour', y),
    collateral: sayi(o, 'collateral', y),
    liqPrice: sayi(o, 'liqPrice', y),
    openCosts: sayi(o, 'openCosts', y),
    leverage: sayiYaDaNull(o, 'leverage', y),
    battery: b
      ? { gold: sayi(b, 'gold', 'quote.battery'), h2o: sayi(b, 'h2o', 'quote.battery'), networkFeeH2o: sayi(b, 'networkFeeH2o', 'quote.battery') }
      : null,
    markPrice: sayiYaDaNull(o, 'markPrice', y),
    priceAt: metinYaDaNull(o, 'priceAt', y),
  };
}

export function pozisyonCoz(x: unknown, yol = 'position'): PozisyonDTO {
  const o = nesne(x, yol);
  const surum = metin(o, 'rulesVersion', yol);
  if (surum === 'CH_13') {
    return {
      rulesVersion: 'CH_13',
      id: metin(o, 'id', yol),
      marketId: metin(o, 'marketId', yol),
      side: taraf(o, yol),
      mode: 'classic',
      leverage: sayi(o, 'leverage', yol),
      marginUsd: sayi(o, 'marginUsd', yol),
      sizeUsd: sayi(o, 'sizeUsd', yol),
      entryPrice: sayiYaDaNull(o, 'entryPrice', yol),
      openedAt: metin(o, 'openedAt', yol),
      tp: sayiYaDaNull(o, 'tp', yol),
      sl: sayiYaDaNull(o, 'sl', yol),
      status: metin(o, 'status', yol),
    };
  }
  if (surum !== 'SK_1') throw new SozlesmeHatasi(`${yol}.rulesVersion`);
  const mod = metin(o, 'mode', yol);
  if (mod !== 'fun' && mod !== 'ranked') throw new SozlesmeHatasi(`${yol}.mode`);
  const f = nesne(o.feeSnapshot, `${yol}.feeSnapshot`);
  const c = nesne(o.costsSoFar, `${yol}.costsSoFar`);
  const fy = `${yol}.feeSnapshot`;
  const cy = `${yol}.costsSoFar`;
  return {
    rulesVersion: 'SK_1',
    id: metin(o, 'id', yol),
    marketId: metin(o, 'marketId', yol),
    side: taraf(o, yol),
    mode: mod,
    leverage: sayi(o, 'leverage', yol),
    marginUsd: sayi(o, 'marginUsd', yol),
    collateralUsd: sayi(o, 'collateralUsd', yol),
    sizeUsd: sayi(o, 'sizeUsd', yol),
    qty: sayi(o, 'qty', yol),
    entryPrice: sayi(o, 'entryPrice', yol),
    markAtOpen: sayi(o, 'markAtOpen', yol),
    openedAt: metin(o, 'openedAt', yol),
    tp: sayiYaDaNull(o, 'tp', yol),
    sl: sayiYaDaNull(o, 'sl', yol),
    trailPct: sayiYaDaNull(o, 'trailPct', yol),
    trailAnchor: sayiYaDaNull(o, 'trailAnchor', yol),
    feeSnapshot: {
      openFeeBps: sayi(f, 'openFeeBps', fy),
      closeFeeBps: sayi(f, 'closeFeeBps', fy),
      borrowPctPerHour: sayi(f, 'borrowPctPerHour', fy),
      slippageBps: sayi(f, 'slippageBps', fy),
      impactUsdPerBps: sayi(f, 'impactUsdPerBps', fy),
    },
    costsSoFar: { open: sayi(c, 'open', cy), impact: sayi(c, 'impact', cy), slipEntry: sayi(c, 'slipEntry', cy) },
    liqPrice: sayi(o, 'liqPrice', yol),
    status: metin(o, 'status', yol),
  };
}

export function pozisyonListesiCoz(x: unknown): PozisyonDTO[] {
  const o = nesne(x, 'positions');
  return dizi(o.open, 'positions.open').map((p, i) => pozisyonCoz(p, `positions.open[${i}]`));
}

export function kapaliIslemCoz(x: unknown, yol = 'trade'): KapaliIslemDTO {
  const o = nesne(x, yol);
  const c = nesne(o.costs, `${yol}.costs`);
  const cy = `${yol}.costs`;
  const imza = metinYaDaNull(o, 'signature', yol);
  const kid = metinYaDaNull(o, 'signatureKeyId', yol);
  const surum = metinYaDaNull(o, 'signatureVersion', yol);
  // K4: üçü birlikte dolu ya da birlikte null; yarım imza sözleşme ihlalidir.
  if ([imza, kid, surum].some(v => v === null) && [imza, kid, surum].some(v => v !== null)) {
    throw new SozlesmeHatasi(`${yol}.signature`);
  }
  return {
    id: metin(o, 'id', yol),
    marketId: metin(o, 'marketId', yol),
    side: taraf(o, yol),
    mode: metin(o, 'mode', yol),
    leverage: sayi(o, 'leverage', yol),
    marginUsd: sayi(o, 'marginUsd', yol),
    sizeUsd: sayi(o, 'sizeUsd', yol),
    entryPrice: sayi(o, 'entryPrice', yol),
    exitPrice: sayi(o, 'exitPrice', yol),
    openedAt: metin(o, 'openedAt', yol),
    closedAt: metin(o, 'closedAt', yol),
    reason: metin(o, 'reason', yol),
    payoutUsd: sayi(o, 'payoutUsd', yol),
    pnlNetUsd: sayi(o, 'pnlNetUsd', yol),
    pnlPct: sayi(o, 'pnlPct', yol),
    gross: sayi(o, 'gross', yol),
    costs: {
      open: sayi(c, 'open', cy),
      impact: sayi(c, 'impact', cy),
      slippage: sayi(c, 'slippage', cy),
      borrow: sayi(c, 'borrow', cy),
      close: sayi(c, 'close', cy),
      total: sayi(c, 'total', cy),
    },
    breakEvenMovePct: sayi(o, 'breakEvenMovePct', yol),
    movePct: sayi(o, 'movePct', yol),
    atr15m: sayiYaDaNull(o, 'atr15m', yol),
    signature: imza,
    signatureKeyId: kid,
    signatureVersion: surum,
  };
}

export function islemSayfasiCoz(x: unknown): IslemSayfasiDTO {
  const o = nesne(x, 'trades');
  return {
    items: dizi(o.items, 'trades.items').map((t, i) => kapaliIslemCoz(t, `trades.items[${i}]`)),
    next: metinYaDaNull(o, 'next', 'trades'),
    monthCostsUsd: sayi(o, 'monthCostsUsd', 'trades'),
  };
}

export function akisCoz(x: unknown): AkisDTO {
  const o = nesne(x, 'flow');
  const l = nesne(o.liq10m, 'flow.liq10m');
  return {
    items: dizi(o.items, 'flow.items').map((s, i) => {
      const yol = `flow.items[${i}]`;
      const so = nesne(s, yol);
      const tur = metin(so, 'kind', yol);
      if (tur !== 'open' && tur !== 'liquidation') throw new SozlesmeHatasi(`${yol}.kind`);
      return { id: metin(so, 'id', yol), kind: tur, side: taraf(so, yol), marketId: metin(so, 'marketId', yol), sizeUsd: sayi(so, 'sizeUsd', yol), at: metin(so, 'at', yol) };
    }),
    liq10m: { longs: sayi(l, 'longs', 'flow.liq10m'), shorts: sayi(l, 'shorts', 'flow.liq10m') },
  };
}

/**
 * WS `positionClosedDetail` (Server `wssOnline.ts` S1-c): SK_1 kapanışında
 * `payload.trade` = `ClosedTradeDTO` (gözcü TP/SL/trailing/likidasyon
 * kapattığında ek istek yok). 1.3 kapanışında `trade` yok → `null`.
 */
export function wsKapanisCoz(payload: unknown): KapaliIslemDTO | null {
  if (!payload || typeof payload !== 'object') return null;
  const p = payload as Nesne;
  if (p.rulesVersion !== 'SK_1' || !p.trade) return null;
  try {
    return kapaliIslemCoz(p.trade, 'ws.trade');
  } catch {
    return null;
  }
}
