/**
 * Sezon ekranlarının saf biçim yardımcıları (A-19) — iOS karşılıklarının
 * birebir portu; React/RN içe aktarmaz, jest'te doğrudan ölçülür.
 *
 *   `bicimle`      ← `String(format:)` (`%@`, `%d`, `%1$@`, `%%`)
 *   `ledger/hms`   ← `TimeWindow.ledger/hms` (Components/Common/TimeWindowLabel.swift)
 *   `kalanSaniye`  ← `TimeWindow.secondsRemaining(iso:now:)`
 *   `kesin`        ← `TrueScale.exact` (gruplamalı, `.floor`; ayraç oyuncunun dili — KARAR 52 i)
 *   `kisaSayi`     ← `formatToShortNumber` (SymbolFormatting.swift: `floor`, `.0` temizliği)
 *   `ZERO_LAW`     ← `ZeroLaw` sözlüğü (Extensions&Enums/ZeroLaw.swift)
 */
import { kisaSayiMetni, tamSayiMetni, type SayiDili } from '../../sayi/sayi';
import { SifirYasasi } from '../../sifir/sifir';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';
import { skDil } from '../../kabuk/dil';

// ── String(format:) ─────────────────────────────────────────────────────

/** iOS `String(format:)` — konumlu (`%2$@`) ve sıralı (`%@`, `%d`, `%ld`) yer tutucular. */
export const bicimle = (kalip: string, ...degerler: Array<string | number>): string => {
  let sira = 0;
  return sayiEkiDuzelt(kalip, degerler, skDil()).replace(/%(?:(\d+)\$)?(l?d|@|%)/g, (_, konum: string | undefined, tur: string) => {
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

/** `TrueScale.exact` — tam sayı, gruplamalı, `.floor`: EN `1,500` · TR `1.500` (tek kaynak `src/sk/sayi`). */
export const kesin = (n: number, dil: SayiDili): string => tamSayiMetni(n, dil);

/** `formatToShortNumber(_: Double)` — varsayılan (kayıp yönü, `floor`) dal: EN `1.2K` · TR `1,2 B`. */
export const kisaSayi = (n: number, dil: SayiDili): string => kisaSayiMetni(n, dil);

// ── ZERO LAW (Doktrin 2. Kural) ─────────────────────────────────────────

/**
 * iOS `ZeroLaw` sözlüğü — durum sözü, ekranın dilinde (KARAR 58 b · 61 a; tek kaynak
 * `src/sk/sifir`, iOS'tan üretilir). Getter: dil değişince yeni söz.
 */
export const ZERO_LAW = {
  get henuz(): string {
    return SifirYasasi.notYet;
  },
  get muhursuz(): string {
    return SifirYasasi.unsealed;
  },
};

/** `ZeroLaw.rank` — sıra yoksa/0 ise kelime, varsa `#n`. */
export const zeroSira = (sira: number | undefined): string => SifirYasasi.rank(sira);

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
