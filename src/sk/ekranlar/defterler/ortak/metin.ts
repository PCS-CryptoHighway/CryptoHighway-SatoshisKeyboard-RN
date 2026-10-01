/**
 * Defterlerin METİN KAPISI (A-17) — iOS `ProvingMetin`/`DayLedgerMetin`/…`.t`/`.tf`.
 *
 * Tablo `dil/{en,tr}.json`, iOS'un altı `.strings` tablosundan ÜRETİLİR
 * (`sozlesme/dil-cikar.mjs`; elle düzenlenmez, nöbet `--dogrula` ile ölçer).
 * Dil seçimi kabuğunki (`skDil()` → i18next): iki dil kaynağı yok.
 *
 * Yedek sırası iOS'la aynı: seçili dil → EN → anahtarın kendisi. Anahtar adı
 * basılırsa test yakalar (`__tests__/sk-defterler`); sessiz boşluk olmaz.
 */
import en from '../dil/en.json';
import tr from '../dil/tr.json';
import { skDil } from '../../../kabuk/dil';

const TABLO: Record<string, Record<string, string>> = { en, tr };

/** Tabloda var mı (test ve geliştirme denetimi için). */
export const dtVarMi = (anahtar: string): boolean => anahtar in TABLO.en;

export const dt = (anahtar: string): string => TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar] ?? anahtar;

export type BicimArg = string | number;

/**
 * iOS `String(format:)` — bu tablolarda geçen biçimler: `%d` `%i` `%ld` `%@` `%s`
 * `%f` `%.Nf` `%%` ve konumlu `%1$d` / `%2$@`. Konumsuz belirteçler sırayla
 * tüketir (iOS gibi). Tanınmayan belirteç olduğu gibi kalır — uydurma yok.
 */
export const iosBicim = (kalip: string, args: readonly BicimArg[]): string => {
  let sira = 0;
  return kalip.replace(
    /%(?:(\d+)\$)?(\.\d+)?(l{0,2}d|i|u|lu|@|s|f|%)/g,
    (tum, konum: string | undefined, hassas: string | undefined, tip: string) => {
      if (tip === '%') return '%';
      const i = konum ? Number(konum) - 1 : sira++;
      if (i >= args.length) return tum;
      const v = args[i];
      if (tip === '@' || tip === 's') return String(v);
      const n = typeof v === 'number' ? v : Number(v);
      if (tip === 'f') {
        const basamak = hassas ? Number(hassas.slice(1)) : 6;
        return Number.isFinite(n) ? n.toFixed(basamak) : String(v);
      }
      // %d: C gibi sıfıra doğru kesilir (iOS `Int` zaten tam sayı verir).
      return Number.isFinite(n) ? String(Math.trunc(n)) : String(v);
    },
  );
};

export const dtf = (anahtar: string, ...args: BicimArg[]): string => iosBicim(dt(anahtar), args);
