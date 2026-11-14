/**
 * Sunucu piyasa uçları (A-2) — `app.use('/market', marketRouter)`, kimliksiz
 * (authenticator'dan önce mount). iOS `MarketService.swift` aynı uçları okur.
 *
 *   GET /market/tickers                  24 sa istatistik (CoinGecko, 30 sn önbellek)
 *   GET /market/chart?symbol=&interval=  `[ms, fiyat][]`
 *   GET /market/klines?symbol=&interval=1m&limit=300  gerçek 1 dk OHLC (SK Terminal, X231 · KARAR 159)
 *
 * Canlı fiyat bu uçlardan DEĞİL, WS `market:price_update`ten gelir.
 * Şekiller çalışma anında denetlenir; `as` ile susturulmaz.
 */
import { API_URL } from '@env';
import { PazarAraligi } from './araliklar';
import { GrafikNoktasi, noktalaraCevir, type Mum } from './grafikVerisi';
import { tabanSembol } from './sembol';

export type PazarTicker = {
  /** Taban sembol: `BTC`. */
  symbol: string;
  name: string;
  currentPrice: number;
  high24h: number | null;
  low24h: number | null;
  priceChange24h: number | null;
  priceChangePercentage24h: number | null;
  totalVolume: number | null;
  marketCap: number | null;
};

const ZAMAN_ASIMI_MS = 10_000;

const sayiYaDaNull = (x: unknown): number | null => {
  const n = typeof x === 'string' ? Number(x) : x;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

export function tickerlariCoz(govde: unknown): PazarTicker[] {
  const veri = (govde as { data?: unknown } | null)?.data;
  if (!Array.isArray(veri)) return [];
  const sonuc: PazarTicker[] = [];
  for (const t of veri) {
    if (!t || typeof t !== 'object') continue;
    const o = t as Record<string, unknown>;
    const symbol = tabanSembol(typeof o.symbol === 'string' ? o.symbol : null);
    const currentPrice = sayiYaDaNull(o.currentPrice);
    if (!symbol || currentPrice === null || currentPrice <= 0) continue;
    sonuc.push({
      symbol,
      name: typeof o.name === 'string' ? o.name : symbol,
      currentPrice,
      high24h: sayiYaDaNull(o.high24h),
      low24h: sayiYaDaNull(o.low24h),
      priceChange24h: sayiYaDaNull(o.priceChange24h),
      priceChangePercentage24h: sayiYaDaNull(o.priceChangePercentage24h),
      totalVolume: sayiYaDaNull(o.totalVolume),
      marketCap: sayiYaDaNull(o.marketCap),
    });
  }
  return sonuc;
}

type Getir = typeof fetch;

async function jsonGetir(yol: string, getir: Getir, taban: string | undefined): Promise<unknown> {
  const kok = (taban ?? '').trim().replace(/\/+$/, '');
  if (!kok) throw new Error('API_URL yok');
  const iptal = new AbortController();
  const sure = setTimeout(() => iptal.abort(), ZAMAN_ASIMI_MS);
  try {
    const yanit = await getir(`${kok}${yol}`, { signal: iptal.signal });
    if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
    return await yanit.json();
  } finally {
    clearTimeout(sure);
  }
}

export async function tickerlariGetir(
  getir: Getir = fetch,
  taban: string | undefined = API_URL,
): Promise<PazarTicker[]> {
  return tickerlariCoz(await jsonGetir('/market/tickers', getir, taban));
}

export async function grafikGetir(
  sembol: string,
  aralik: PazarAraligi,
  getir: Getir = fetch,
  taban: string | undefined = API_URL,
): Promise<GrafikNoktasi[]> {
  const s = tabanSembol(sembol);
  if (!s) return [];
  const q = `symbol=${encodeURIComponent(s)}&interval=${encodeURIComponent(aralik)}`;
  const govde = await jsonGetir(`/market/chart?${q}`, getir, taban);
  return noktalaraCevir((govde as { data?: unknown } | null)?.data);
}

// ── SK Terminal 1 dk mum geçmişi (X231 · KARAR 159; web `src/sim/candles.ts` `fetchCandles` emsali) ──────────────

/** Terminal grafiğinin mumu (LWC çubuğu: açılış dakikası, saniye). `grafikVerisi.Mum` ile aynı şekil. */
export type TerminalMumu = Mum;
export type TerminalGecmisi = { mumlar: TerminalMumu[]; kaynak: 'klines' | 'chart' };
/** Web Terminal ile aynı pencere: `GET /market/klines?interval=1m&limit=300`. */
export const TERMINAL_MUM_SAYISI = 300;

const sonlu = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/**
 * `{ data: { candles: [{ openTime, open, high, low, close, volume, closeTime }] } }` (Server `klines.service.ts › Mum`)
 * → artan, tekil dakika mumları. Bozuk satır atılır, değer uydurulmaz.
 */
export function klinesCoz(govde: unknown): TerminalMumu[] {
  const ham = (govde as { data?: { candles?: unknown } } | null)?.data?.candles;
  if (!Array.isArray(ham)) return [];
  const sonuc: TerminalMumu[] = [];
  for (const k of ham) {
    const o = k as Record<string, unknown> | null;
    if (!o || !sonlu(o.openTime) || !sonlu(o.open) || !sonlu(o.high) || !sonlu(o.low) || !sonlu(o.close)) continue;
    const time = Math.floor(o.openTime / 1000);
    const son = sonuc[sonuc.length - 1];
    if (son && time <= son.time) continue;
    sonuc.push({ time, open: o.open, high: o.high, low: o.low, close: o.close });
  }
  return sonuc;
}

/**
 * Yedek: `/market/chart` dakika noktaları (o dakikanın son fiyatı) → mum. Web `candlesFromPoints` kuralı: her dakika
 * bir öncekinin kapanışından açılır (fiyat arada sıçramadı), yüksek/düşük açılış ile nokta arasıdır. İlk dakikanın
 * öncesi bilinmez: o mum tek fiyattır.
 */
export function noktalardanMumlar(noktalar: readonly GrafikNoktasi[]): TerminalMumu[] {
  const sonuc: TerminalMumu[] = [];
  for (const p of noktalar) {
    const time = Math.floor(p.time / 60) * 60;
    const son = sonuc[sonuc.length - 1];
    if (son && time < son.time) continue;
    if (son && time === son.time) {
      son.high = Math.max(son.high, p.value);
      son.low = Math.min(son.low, p.value);
      son.close = p.value;
      continue;
    }
    const open = son ? son.close : p.value;
    sonuc.push({ time, open, high: Math.max(open, p.value), low: Math.min(open, p.value), close: p.value });
  }
  return sonuc;
}

/**
 * Terminal geçmişi: önce Server'ın gerçek 1 dk OHLC'si (`/market/klines`, kimlik öncesi, SK şemsiyesi arkasında;
 * ilan edilen coinler). Uç yoksa / kaynak düşmüşse (404 · 400 kapsam dışı · 503 `KLINES_OFFLINE`) ya da boşsa Server'ın
 * fiyat kaydı (`/market/chart` 1m). İkisi de düşerse ilk hata fırlar (ekran OFFLINE der).
 */
export async function terminalMumlariGetir(
  sembol: string,
  getir: Getir = fetch,
  taban: string | undefined = API_URL,
): Promise<TerminalGecmisi> {
  const s = tabanSembol(sembol);
  if (!s) return { mumlar: [], kaynak: 'klines' };
  const q = `symbol=${encodeURIComponent(s)}&interval=1m&limit=${TERMINAL_MUM_SAYISI}`;
  let ilkHata: unknown = null;
  try {
    const mumlar = klinesCoz(await jsonGetir(`/market/klines?${q}`, getir, taban));
    if (mumlar.length > 0) return { mumlar: mumlar.slice(-TERMINAL_MUM_SAYISI), kaynak: 'klines' };
  } catch (e) {
    ilkHata = e;
  }
  try {
    const mumlar = noktalardanMumlar(await grafikGetir(s, '1m', getir, taban));
    return { mumlar: mumlar.slice(-TERMINAL_MUM_SAYISI), kaynak: 'chart' };
  } catch (e) {
    throw ilkHata ?? e;
  }
}
