/**
 * GRAFİK ARALIKLARI — Server `features/market/market.service.ts` aynası,
 * iOS `MarketIntervals.swift` ile birebir (A-2).
 *
 *   tick (Redis geçmişi) : 1s · 1m · 1h
 *   uzun (CoinGecko)     : 1D · 7D · 1M · 3M · ALL   (1Y bilerek yok: sunucu
 *                          365 güne kırpar, ALL ile aynı veriyi döner)
 *
 * ⚠ `1m` (dakika) ile `1M` (ay) AYNI DEĞİL; sunucu büyük/küçük harfle ayırır.
 * Sunucunun bilmediği bir aralık (1.3'ün 15m, 1w, 3d …) sessizce 1 günlük
 * grafiğe düşüyordu: düğme yazdığını göstermiyordu. Bu dosya tek kaynaktır.
 */
export const TICK_ARALIKLARI = ['1s', '1m', '1h'] as const;
export const UZUN_ARALIKLAR = ['1D', '7D', '1M', '3M', 'ALL'] as const;
export const BILINEN_ARALIKLAR = [...TICK_ARALIKLARI, ...UZUN_ARALIKLAR] as const;

export type PazarAraligi = (typeof BILINEN_ARALIKLAR)[number];

/** Ekranların düğme sırası (altı düğme; 1.3'ün iki ekranındaki yerleri korur). */
export const EKRAN_ARALIKLARI: readonly PazarAraligi[] = ['1s', '1m', '1h', '1D', '7D', 'ALL'];

export const VARSAYILAN_ARALIK: PazarAraligi = '1h';

/** 1.3'ün kayıtlı seçimleri (store, AsyncStorage) sunucu adına çevrilir. */
const ESKI_ADLAR: Record<string, PazarAraligi> = {
  '1d': '1D',
  '1w': '7D',
  '7d': '7D',
  all: 'ALL',
  All: 'ALL',
};

export function araligiCoz(deger: string | null | undefined): PazarAraligi {
  if (!deger) return VARSAYILAN_ARALIK;
  if ((BILINEN_ARALIKLAR as readonly string[]).includes(deger)) return deger as PazarAraligi;
  return ESKI_ADLAR[deger] ?? VARSAYILAN_ARALIK;
}

export const tickAraligiMi = (a: PazarAraligi) =>
  (TICK_ARALIKLARI as readonly string[]).includes(a);

/** Canlı fiyatın grafiğe yazıldığı kova (sn). Uzun aralıkta veriden çıkar. */
export function canliKovaSn(a: PazarAraligi): number | null {
  if (a === '1s') return 1;
  if (a === '1m') return 60;
  if (a === '1h') return 3600;
  return null;
}
