/**
 * Oyun salonunun dili (A-21) — iOS `AppLocale.t(_:_:)` karşılığı.
 *
 * Tablo `dil/{en,tr}.json`; iOS `Localizable.strings`ten `dil/uret.mjs` ile
 * üretilir (salon kaynağında geçen anahtarlar kadar; ortak JSON'a yazılmaz —
 * ANDROID-PARITE §2 "Metin"). Dil seçimi kabuğunkiyle aynı (`skDil()`).
 *
 * Biçim: iOS `String(format:)` alt kümesi — `%@` `%d` `%1$@` `%2$d` `%%`.
 * Argümansız çağrıda metin AYNEN döner (iOS'ta da `t(key)` biçimlemez:
 * "NEXT BOUT · 50% REWARD" `%` taşır).
 */
import { tamSayiMetni, type SayiDili } from '../../sayi/sayi';
import { skDil } from '../../kabuk/dil';
import { SifirYasasi } from '../../sifir/sifir';
import en from './dil/en.json';
import tr from './dil/tr.json';
import { sayiEkiDuzelt } from '../../sayi/turkceSayiEki';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const bicimle = (kalip: string, argumanlar: readonly (string | number)[]): string => {
  if (argumanlar.length === 0) return kalip;
  let sira = 0;
  return sayiEkiDuzelt(kalip, argumanlar, skDil()).replace(/%(?:(\d+)\$)?([@d%])/g, (_, konum: string | undefined, tur: string) => {
    if (tur === '%') return '%';
    const i = konum ? Number(konum) - 1 : sira++;
    const v = argumanlar[i];
    if (v === undefined) return '';
    return tur === 'd' ? String(Math.trunc(Number(v))) : String(v);
  });
};

/** Anahtar yoksa İngilizce, o da yoksa anahtarın kendisi — sessiz boşluk yok; test eksik anahtarı kırmızı sayar. */
export const salonT = (anahtar: string, ...argumanlar: (string | number)[]): string =>
  bicimle(TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? anahtar, argumanlar);

/** iOS `TrueScale.exact` — gruplu, kesirsiz, aşağı yuvarlar; ayraç oyuncunun dili (KARAR 52 i): EN "1,234" · TR "1.234". */
export const tamSayi = (n: number, dil: SayiDili): string => tamSayiMetni(n, dil);

// ── ZERO LAW (iOS `ZeroLaw.swift`) — durum sözü, ekranın dilinde ─────────
// iOS dil-rol (2026-10-07, KARAR 58 b · 61 a): sözlük bir DURUM SÖZÜDÜR, kazanılmış
// ad değil → TR'de "HENÜZ DEĞİL" / "İŞARETSİZ". Eski "[K] çevrilmez" notu bu iki
// KARAR'dan önceydi. Sözler tek kaynaktan (`src/sk/sifir`, iOS'tan üretilir);
// salon sözleşmesi ayrıca `sozlesme/ayna.json` › `ios.sifir` ile test eder.
// `hedefe` = iOS `ZeroLaw.toTarget` (TR "HEDEF N"; eski tek dilli "TO N" düzeldi).
export const SIFIR = {
  get isaretlenmedi(): string {
    return SifirYasasi.unmarked;
  },
  get henuzDegil(): string {
    return SifirYasasi.notYet;
  },
  hedefe: (n: number): string => SifirYasasi.toTarget(n),
};
