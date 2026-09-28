/**
 * Sunucu fiyatları TABAN sembolle taşır (`{ BTC: 78500.5 }`, binance.service
 * `snapshot[symbol]`). 1.3'ün ekranları `BTCUSDT` biçimini de kullanıyor;
 * iki biçim tek anahtara iner (iOS `PriceTickService` aynı ekleri söker).
 */
const EKLER = ['USDT', 'BUSD', 'USDC', 'USD', 'P1X'];

export function tabanSembol(sembol?: string | null): string | null {
  if (!sembol) return null;
  let s = sembol.trim().toUpperCase().replace(/[/_-]/g, '');
  for (const ek of EKLER) {
    if (s.length > ek.length && s.endsWith(ek)) {
      s = s.slice(0, -ek.length);
      break;
    }
  }
  return s || null;
}
