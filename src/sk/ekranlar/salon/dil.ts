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
import { skDil } from '../../kabuk/dil';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<string, Record<string, string>> = { en, tr };

export const bicimle = (kalip: string, argumanlar: readonly (string | number)[]): string => {
  if (argumanlar.length === 0) return kalip;
  let sira = 0;
  return kalip.replace(/%(?:(\d+)\$)?([@d%])/g, (_, konum: string | undefined, tur: string) => {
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

/** iOS `TrueScale.exact` — `en_US_POSIX`, gruplu, kesirsiz, aşağı yuvarlar: her dilde "1,234". */
export const tamSayi = (n: number): string => {
  const t = Math.floor(n);
  const s = Math.abs(t).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return t < 0 ? `-${s}` : s;
};

// ── ZERO LAW (iOS `ZeroLaw.swift`) — durum sözü, ekranın dilinde ─────────
// iOS dil-rol (2026-10-07, KARAR 58 b · 61 a): sözlük bir DURUM SÖZÜDÜR, kazanılmış
// ad değil → TR'de "HENÜZ DEĞİL" / "İŞARETSİZ". Eski "[K] çevrilmez" notu bu iki
// KARAR'dan önceydi. Değerler `sozlesme/ayna.json` › `ios.sifir` ile test edilir.
const durumSozu = (ingilizce: string, turkce: string): string => (skDil() === 'tr' ? turkce : ingilizce);
export const SIFIR = {
  get isaretlenmedi(): string {
    return durumSozu('UNMARKED', 'İŞARETSİZ');
  },
  get henuzDegil(): string {
    return durumSozu('NOT YET', 'HENÜZ DEĞİL');
  },
  hedefe: (n: number) => `TO ${n}`,
};
