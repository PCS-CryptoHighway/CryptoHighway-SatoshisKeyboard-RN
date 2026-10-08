/**
 * ZERO LAW — durum sözlüğünün RN'deki TEK kaynağı (iOS `Extensions&Enums/ZeroLaw.swift`).
 *
 * iOS dil-rol (2026-10-07, KARAR 58 b · 61 a): "NOT YET · UNMARKED …" bir DURUM
 * SÖZÜDÜR, kazanılmış ad değil → ekranın dilinde basılır (TR "HENÜZ DEĞİL ·
 * İŞARETSİZ …"). Sözler `ayna.json`dan gelir; ayna iOS'tan `uret.mjs` ile üretilir,
 * elle yazılmaz. Dil seçimi iOS `AppLocale.paraDili` = RN `seciliParaDili()`.
 *
 * Sözler GETTER'dır: modül yüklenirken dondurulmaz, oyuncu dil değiştirince bir
 * sonraki çizim yeni dili basar. Ekran dosyalarında "NOT YET" gibi literal yazmak
 * nöbette 🔴 (`tools/nobet/sifir_yasasi.py`).
 */
import { seciliParaDili } from '../para/sanalDolar';
import ayna from './ayna.json';
import { sayiEkiDuzelt } from '../sayi/turkceSayiEki';

type Soz = keyof typeof ayna.sozluk;
const soz = (ad: Soz): string => ayna.sozluk[ad][seciliParaDili()];

export const SifirYasasi = {
  /** Gün sayacı henüz başlamadı. */
  get dayOne(): string {
    return soz('dayOne');
  },
  /** İlerleme sayacı henüz kımıldamadı. */
  get notYet(): string {
    return soz('notYet');
  },
  /** Henüz bir sıralama mühürlenmedi. */
  get unsealed(): string {
    return soz('unsealed');
  },
  /** Henüz bir all-time rekor işaretlenmedi. */
  get unmarked(): string {
    return soz('unmarked');
  },
  /** Henüz bir ölçüm alınmadı. */
  get unmeasured(): string {
    return soz('unmeasured');
  },
  /** Sunucu bu değeri SÖYLEMEDİ (yokluk ≠ sıfır). */
  get unknown(): string {
    return soz('unknown');
  },
  /** Dar rozet biçimleri — iOS'ta da tek biçim (KARAR 58 d). */
  dayOneTight: ayna.dayOneTight,
  unknownTight: ayna.unknownTight,

  /** `toTarget(_:)` — "0 / N" yerine hedef: EN "TO N" · TR "HEDEF N". */
  toTarget: (hedef: number): string =>
    sayiEkiDuzelt(ayna.toTarget[seciliParaDili()], [hedef], seciliParaDili()).replace('%d', String(hedef)),
  /** `days(_:)` — 0 → DAY ONE. */
  days: (v: number): string => (v > 0 ? String(v) : soz('dayOne')),
  /** `count(_:empty:)` — 0 → verilen söz (varsayılan NOT YET). */
  count: (v: number, bos?: string): string => (v > 0 ? String(v) : bos ?? soz('notYet')),
  /** `count(formatted:empty:)` — sıfırdan farklı rakam yoksa söz. */
  countFormatted: (metin: string, bos?: string): string => (/[1-9]/.test(metin) ? metin : bos ?? soz('notYet')),
  /** `record(_:)` — 0 → UNMARKED. */
  record: (v: number): string => (v > 0 ? String(v) : soz('unmarked')),
  /** `measure(_:)` — ≤0 → UNMEASURED. Swift `.rounded()` pozitifte `Math.round`. */
  measure: (v: number): string => (v > 0 ? String(Math.round(v)) : soz('unmeasured')),
  /** `rank(_:)` — sıra yoksa/0 ise UNSEALED, varsa `#n`. */
  rank: (v: number | null | undefined): string => (v != null && v > 0 ? `#${v}` : soz('unsealed')),
  /** `reported(_:missing:)` — `null` yokluk işareti basar, asla 0 uydurmaz. */
  reported: (v: number | null | undefined, eksik: string = ayna.unknownTight): string => (v == null ? eksik : String(v)),
  /** `isWord(_:)` — ilk karakter rakam değilse söz (punto düşer); iOS'ta `#7` de söz sayılır. */
  isWord: (metin: string): boolean => !/^[0-9]/.test(metin),
};
