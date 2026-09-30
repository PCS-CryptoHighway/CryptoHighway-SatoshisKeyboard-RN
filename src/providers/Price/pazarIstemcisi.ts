/**
 * Sunucu piyasa uçları (A-2) — `app.use('/market', marketRouter)`, kimliksiz
 * (authenticator'dan önce mount). iOS `MarketService.swift` aynı uçları okur.
 *
 *   GET /market/tickers                  24 sa istatistik (CoinGecko, 30 sn önbellek)
 *   GET /market/chart?symbol=&interval=  `[ms, fiyat][]`
 *
 * Canlı fiyat bu uçlardan DEĞİL, WS `market:price_update`ten gelir.
 * Şekiller çalışma anında denetlenir; `as` ile susturulmaz.
 */
import { API_URL } from '@env';
import { PazarAraligi } from './araliklar';
import { GrafikNoktasi, noktalaraCevir } from './grafikVerisi';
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
