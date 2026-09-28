/**
 * GRAFİK VERİSİ — saf dönüşümler (A-2).
 *
 * Sunucu `/market/chart` noktaları `[ms, fiyat]` döner (Redis tick ya da
 * CoinGecko). Mum (OHLC) sunucuda YOK. 1.3'ün mum düğmesi kalır (eksiltme
 * yasak) ve mumlar GERÇEK noktalardan kurulur: ardışık `kovaBoyu` nokta bir
 * mum olur — açılış ilk, kapanış son, tepe/dip o noktaların en yükseği/en
 * düşüğü. Uydurma nokta yok; tek noktalı mum düz çizgidir ve öyle görünür.
 */
export type GrafikNoktasi = { time: number; value: number };
export type Mum = { time: number; open: number; high: number; low: number; close: number };

/** Sunucu gövdesi → sıralı, tekil saniyeli noktalar. Bozuk satır atılır. */
export function noktalaraCevir(ham: unknown): GrafikNoktasi[] {
  if (!Array.isArray(ham)) return [];
  const saniyeye = new Map<number, number>();
  for (const satir of ham) {
    if (!Array.isArray(satir) || satir.length < 2) continue;
    const ms = Number(satir[0]);
    const fiyat = Number(satir[1]);
    if (!Number.isFinite(ms) || !Number.isFinite(fiyat) || fiyat <= 0) continue;
    saniyeye.set(Math.floor(ms / 1000), fiyat); // aynı saniyede son değer
  }
  return Array.from(saniyeye, ([time, value]) => ({ time, value })).sort(
    (a, b) => a.time - b.time,
  );
}

/** Uzun aralıkta canlı nokta kovası: son iki noktanın aralığı (≥ 60 sn). */
export function veridenKovaSn(noktalar: GrafikNoktasi[]): number {
  const n = noktalar.length;
  if (n < 2) return 60;
  return Math.max(60, noktalar[n - 1].time - noktalar[n - 2].time);
}

/**
 * Canlı fiyatı grafiğe yazar: son noktayla aynı kovadaysa onu günceller,
 * değilse yeni nokta ekler. Geriye giden zaman yok sayılır.
 */
export function canliNoktaUygula(
  noktalar: GrafikNoktasi[],
  zamanMs: number,
  fiyat: number,
  kovaSn: number,
): GrafikNoktasi[] {
  const time = Math.floor(zamanMs / 1000);
  const son = noktalar[noktalar.length - 1];
  if (!son) return [{ time, value: fiyat }];
  if (time < son.time) return noktalar;
  const kova = Math.max(1, kovaSn);
  if (Math.floor(time / kova) === Math.floor(son.time / kova)) {
    const kopya = noktalar.slice();
    kopya[kopya.length - 1] = { time: son.time, value: fiyat };
    return kopya;
  }
  return [...noktalar, { time, value: fiyat }];
}

export const HEDEF_MUM_SAYISI = 60;

/** İlk yüklemede sabitlenir; canlı noktalar son muma katılır. */
export const mumKovaBoyu = (noktaSayisi: number) =>
  Math.max(1, Math.ceil(noktaSayisi / HEDEF_MUM_SAYISI));

export function mumlaraCevir(noktalar: GrafikNoktasi[], kovaBoyu: number): Mum[] {
  const boy = Math.max(1, Math.floor(kovaBoyu));
  const mumlar: Mum[] = [];
  for (let i = 0; i < noktalar.length; i += boy) {
    const grup = noktalar.slice(i, i + boy);
    let high = -Infinity;
    let low = Infinity;
    for (const p of grup) {
      if (p.value > high) high = p.value;
      if (p.value < low) low = p.value;
    }
    mumlar.push({
      time: grup[0].time,
      open: grup[0].value,
      high,
      low,
      close: grup[grup.length - 1].value,
    });
  }
  return mumlar;
}
