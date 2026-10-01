/**
 * Sayı ve zaman biçimleri — iOS kaynaklarının birebir aynası (A-20).
 *
 *   `ZeroLaw`            ← `Extensions&Enums/ZeroLaw.swift` (yokluk sıfır gibi görünmez)
 *   `kisaSayi`           ← `SymbolFormatting.swift › formatToShortNumber` (floor yolu)
 *   `defterSuresi`       ← `TimeWindowLabel.swift › TimeWindow.ledger`
 *   `goreliKisa`         ← `OrderHubView.relativeShort`
 *
 * Saf fonksiyonlar; `__tests__/hesap.test.ts` iOS'un sınır değerleriyle ölçer.
 */

export const SifirYasasi = {
  notYet: 'NOT YET',
  unsealed: 'UNSEALED',
  unknownTight: '—',
  /** Değer yoksa "—"; `?? 0` YASAK (bir kart oyununda "bedava/güçsüz" iddiası olur). */
  reported: (deger: number | null | undefined, eksik = '—'): string =>
    deger === null || deger === undefined ? eksik : String(deger),
  /** Sıra yoksa ya da 0 ise "UNSEALED"; varsa "#n". */
  rank: (deger: number | null | undefined): string => (deger && deger > 0 ? `#${deger}` : 'UNSEALED'),
  /**
   * Kelime mi (punto küçülür) — iOS `ZeroLaw.isWord` BİREBİR: ilk karakter
   * rakam değilse kelime. ⚠ "#3" de bu tanımla kelimedir (ilk karakter `#`);
   * iOS sırayı küçük puntoyla çiziyor, Android aynısını yapar.
   */
  kelimeMi: (metin: string): boolean => !/^\d/.test(metin),
};

const EKLER = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N', 'd', 'U', 'D', '!', '@', '#', '$', '%', '^', '&', '*'];

/**
 * `formatToShortNumber` — kayıp/bakiye yolu (aşağı yuvarlar; "hiçbir
 * yuvarlama oyuncunun lehine olamaz", §7b.5). <1000 olduğu gibi (en çok 2
 * hane, aşağı), üstü kademe + bir ondalık (aşağı), 1000'e taşarsa 999.9.
 */
export const kisaSayi = (sayi: number): string => {
  if (Number.isNaN(sayi)) return '0';
  const mutlak = Math.abs(sayi);
  if (mutlak < 1000) {
    if (Math.floor(sayi) === sayi) return String(sayi);
    const asagi = Math.floor(sayi * 100) / 100;
    return String(asagi);
  }
  let kademe = Math.floor(Math.log10(mutlak) / 3);
  if (kademe >= EKLER.length) kademe = EKLER.length - 1;
  if (kademe < 0) kademe = 0;
  const kisa = sayi / Math.pow(1000, kademe);
  let yuvarlak = Math.floor(kisa * 10) / 10;
  if (yuvarlak >= 1000) yuvarlak = 999.9;
  else if (yuvarlak <= -1000) yuvarlak = -999.9;
  const metin = yuvarlak.toFixed(1);
  return (metin.endsWith('.0') ? metin.slice(0, -2) : metin) + EKLER[kademe];
};

/** `TimeWindow.ledger` — "2d 6h" / "2h 11m". */
export const defterSuresi = (sn: number): string => {
  const s = Math.max(0, Math.trunc(sn));
  const gun = Math.floor(s / 86400);
  const saat = Math.floor((s % 86400) / 3600);
  if (gun > 0) return `${gun}d ${saat}h`;
  return `${saat}h ${Math.floor((s % 3600) / 60)}m`;
};

/** `TimeWindow.liveThreshold` — kapanış penceresi 48 saat. */
export const CANLI_ESIK_SN = 48 * 3600;

/** ISO tarih → ms; çözülemezse `null` (iOS `ISO8601DateFormatter` iki biçimi dener). */
export const isoMs = (iso: string): number | null => {
  if (!/^\d{4}-\d{2}-\d{2}T/.test(iso)) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
};

/** `relativeShort` — "now" · "5m" · "3h" · "2d"; çözülemezse boş. */
export const goreliKisa = (iso: string, simdi: number = Date.now()): string => {
  const ms = isoMs(iso);
  if (ms === null) return '';
  const sn = Math.trunc((simdi - ms) / 1000);
  if (sn < 60) return 'now';
  if (sn < 3600) return `${Math.floor(sn / 60)}m`;
  if (sn < 86400) return `${Math.floor(sn / 3600)}h`;
  return `${Math.floor(sn / 86400)}d`;
};
