/**
 * Sezon ekranlarının saf biçim yardımcıları (A-19) — iOS karşılıklarının
 * birebir portu; React/RN içe aktarmaz, jest'te doğrudan ölçülür.
 *
 *   `bicimle`      ← `String(format:)` (`%@`, `%d`, `%1$@`, `%%`)
 *   `ledger/hms`   ← `TimeWindow.ledger/hms` (Components/Common/TimeWindowLabel.swift)
 *   `kalanSaniye`  ← `TimeWindow.secondsRemaining(iso:now:)`
 *   `kesin`        ← `TrueScale.exact` (en_US_POSIX, gruplamalı, `.floor`)
 *   `kisaSayi`     ← `formatToShortNumber` (SymbolFormatting.swift: `floor`, `.0` temizliği)
 *   `ZERO_LAW`     ← `ZeroLaw` sözlüğü (Extensions&Enums/ZeroLaw.swift)
 */

// ── String(format:) ─────────────────────────────────────────────────────

/** iOS `String(format:)` — konumlu (`%2$@`) ve sıralı (`%@`, `%d`, `%ld`) yer tutucular. */
export const bicimle = (kalip: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return kalip.replace(/%(?:(\d+)\$)?(l?d|@|%)/g, (_, konum: string | undefined, tur: string) => {
    if (tur === '%') return '%';
    const i = konum ? Number(konum) - 1 : sira++;
    const v = degerler[i];
    if (v === undefined) return '';
    return tur === '@' ? String(v) : String(Math.trunc(Number(v)));
  });
};

// ── Zaman ───────────────────────────────────────────────────────────────

/** ISO-8601 (kesirli ya da düz) → ms; çözülemezse `null` (iOS `parse` nil). */
export const isoMs = (iso: string): number | null => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:?\d{2})$/.test(iso)) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
};

/** Kalan saniye (`Int(end - now)`, sıfıra doğru kırpılır); çözülemezse `null`. */
export const kalanSaniye = (iso: string, simdi: number = Date.now()): number | null => {
  const son = isoMs(iso);
  return son === null ? null : Math.trunc((son - simdi) / 1000) || 0; // -0 → 0
};

/** "2d 6h" / "2h 11m" — `TimeWindow.ledger`. */
export const ledger = (sn: number): string => {
  const s = Math.max(0, sn);
  const gun = Math.floor(s / 86400);
  const saat = Math.floor((s % 86400) / 3600);
  if (gun > 0) return `${gun}d ${saat}h`;
  return `${saat}h ${Math.floor((s % 3600) / 60)}m`;
};

const iki = (n: number) => String(n).padStart(2, '0');
/** "47h 59m 59s" — `TimeWindow.hms`. */
export const hms = (sn: number): string => {
  const s = Math.max(0, sn);
  return `${Math.floor(s / 3600)}h ${iki(Math.floor((s % 3600) / 60))}m ${iki(s % 60)}s`;
};

/** iOS `TimeWindow.liveThreshold` — kapanış penceresi 48 saat. */
export const SON_PENCERE_SN = 48 * 3600;

/** Sezon GERÇEKTEN kapanış penceresinde mi (sunucu `endsAt` ≤ 48 sa ve > 0). */
export const sonPencereMi = (iso: string, simdi: number = Date.now()): boolean => {
  const s = kalanSaniye(iso, simdi);
  return s !== null && s > 0 && s <= SON_PENCERE_SN;
};

// ── Sayı ────────────────────────────────────────────────────────────────

/** `TrueScale.exact` — tam sayı, en-US gruplamalı ("1,500"), `.floor`. */
export const kesin = (n: number): string => {
  const t = Math.floor(n);
  const isaret = t < 0 ? '-' : '';
  return isaret + String(Math.abs(t)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const EKLER = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N', 'd', 'U', 'D', '!', '@', '#', '$', '%', '^', '&', '*'];

/** `formatToShortNumber(_: Double)` — varsayılan (kayıp yönü, `floor`) dal. */
export const kisaSayi = (n: number): string => {
  if (Number.isNaN(n)) return '0';
  const mutlak = Math.abs(n);
  if (mutlak < 1000) {
    if (Math.floor(n) === n) return String(Math.trunc(n));
    const kirpik = Math.floor(n * 100) / 100;
    return String(kirpik);
  }
  let kat = Math.floor(Math.log10(mutlak) / 3);
  if (kat >= EKLER.length) kat = EKLER.length - 1;
  if (kat < 0) kat = 0;
  let yuvarlak = Math.floor((n / Math.pow(1000, kat)) * 10) / 10;
  if (yuvarlak >= 1000) yuvarlak = 999.9;
  else if (yuvarlak <= -1000) yuvarlak = -999.9;
  const metin = yuvarlak.toFixed(1);
  return (metin.endsWith('.0') ? metin.slice(0, -2) : metin) + EKLER[kat];
};

// ── ZERO LAW (Doktrin 2. Kural) ─────────────────────────────────────────

/** iOS `ZeroLaw` sözlüğü — iOS'ta da EN sabitlerdir (çevrilmez). */
export const ZERO_LAW = { henuz: 'NOT YET', muhursuz: 'UNSEALED' } as const;

/** `ZeroLaw.rank` — sıra yoksa/0 ise kelime, varsa `#n`. */
export const zeroSira = (sira: number | undefined): string =>
  sira !== undefined && sira > 0 ? `#${sira}` : ZERO_LAW.muhursuz;

/** `ZeroLaw.isWord` — ilk karakter rakam değilse kelimedir (punto düşer). */
export const kelimeMi = (metin: string): boolean => !/^\d/.test(metin);

// ── Sezon başlığı ───────────────────────────────────────────────────────

/**
 * iOS `seasonDisplayTitle` — eyebrow "HIGHWAY PASS" + başlık "HIGHWAY PASS —
 * SEASON 1" aynı adı iki kez basıyordu; başlık eyebrow'la çakışan öneki düşürür.
 * Önek yoksa birebir aynı döner; önek düşünce boş kalırsa ham başlık.
 */
export const sezonBasligi = (ham: string): string => {
  const ONEK = 'HIGHWAY PASS';
  let t = ham.trim();
  if (!t.toUpperCase().startsWith(ONEK)) return t;
  t = t.slice(ONEK.length).replace(/^[ \-—–·:]+|[ \-—–·:]+$/g, '');
  return t.length ? t : ham;
};

/** RECENT rafının tarih satırı — "Sep 6" / "6 Eyl" (iOS `MMMd` şablonu). */
export const bitisGunu = (iso: string, dil: 'en' | 'tr'): string | null => {
  const ms = isoMs(iso);
  if (ms === null) return null;
  try {
    return new Date(ms).toLocaleDateString(dil === 'tr' ? 'tr-TR' : 'en-US', { month: 'short', day: 'numeric' });
  } catch {
    return null;
  }
};
