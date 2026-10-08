/**
 * Rehber dili (A-23) — iOS `AppLocale.t` / `LocalizedStringKey` karşılığı.
 *
 * Tablo `dil/{en,tr}.json`; iOS `Localizable.strings`ten `dil/uret.mjs` üretir
 * (hangi anahtarın hangi ekrana ait olduğu iOS ekran dosyalarından ÇIKARILIR,
 * elle yazılmaz). Dil seçimi kabuğunki (`skDil`): iki dil kaynağı yok.
 *
 * İçerik tablosu yerelleştirilen her metni `A('anahtar')` ile taşır; birebir
 * basılan kanonik adlar (Standard, LFA Hub…) düz dizedir — iOS'ta da öyle.
 */
import en from './dil/en.json';
import tr from './dil/tr.json';
import { skDil } from '../../kabuk/dil';
import { buyukHarf } from '../../harf/harf';

const TABLO: Record<string, Record<string, string>> = { en, tr };

/** Yerelleştirilen metnin ANAHTARI (içerik tablosunda dize ile karışmasın diye kutulu). */
export type Anahtar = { readonly a: string };
export const A = (a: string): Anahtar => ({ a });
export const anahtarMi = (x: unknown): x is Anahtar =>
  typeof x === 'object' && x !== null && typeof (x as Anahtar).a === 'string';

/**
 * iOS kuralı: anahtar yoksa ANAHTARIN KENDİSİ basılır (cümle-anahtar deseni:
 * `"Get Started"` hem anahtar hem EN metin). TR'de yoksa EN'e düşer.
 */
export const rT = (k: Anahtar | string): string => {
  const a = typeof k === 'string' ? k : k.a;
  return TABLO[skDil()][a] ?? TABLO.en[a] ?? a;
};

/** Anahtarsa çevirir, düz dizeyse birebir basar (iOS `Text(String)`). */
export const metin = (k: Anahtar | string): string => (anahtarMi(k) ? rT(k) : k);

/**
 * iOS `.rdlYazi(.bolum)` YERELE DUYARLI büyütür ("i" → "İ"; StreakTutorialSheet
 * notu). RN `textTransform` cihaz yereline bakar, oyun diline değil — bu yüzden
 * büyütme JS'te, metnin kendi diliyle (tek yardımcı `src/sk/harf`; TR'de İngilizce
 * kalan "Laser Focus Again" İ almaz).
 */
export const buyuk = (s: string): string => buyukHarf(s, 'dil');
