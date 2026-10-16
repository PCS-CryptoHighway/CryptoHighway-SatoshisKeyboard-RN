/**
 * Cüzdan geçmişinin dili (RN Blok 364, KARAR 115 S4) — DÜZ anahtar tablosu `dil/{en,tr}.json`,
 * RN-yerli (iOS/Server'da eşi yok; web `account.json` `activity.kind.*` ile aynı söz, nöbet
 * `cuzdan_gecmisi.py` H7 ölçer). Dil seçimi kabuğunki (`skDil`); seçili dilde yoksa EN.
 *
 * `cuzdan.hareket.tur.<EconomyMutationKind>` = kaynağın adı (KARAR 115 §4.3); bilinmeyen tür
 * `cuzdan.hareket.tur.other`. Parça şablonları `%@` (iOS biçimi): `cuzdan.hareket.gold` ·
 * `cuzdan.hareket.kalem.<itemCode>` · `cuzdan.hareket.kalem.other` (`%1$@x %2$@` = adet, kod).
 * TR satırları onay 67'de onaylandı (KARAR 81 c; defter 364 bölümü 0): değerler iOS 363 `ONAY63`/`ONAY64`
 * çivisiyle bayt bayt, nöbet `cuzdan_gecmisi.py` H6 ters kural.
 */
import { skDil } from '../kabuk/dil';
import { sayiEkiDuzelt } from '../sayi/turkceSayiEki';
import en from './dil/en.json';
import tr from './dil/tr.json';

const TABLO: Record<string, Record<string, string>> = { en, tr };

/** Anahtar seçili dilde, yoksa EN; hiçbirinde yoksa `undefined` (çağıran kaynağın adına düşer). */
export const cT = (anahtar: string): string | undefined => TABLO[skDil()]?.[anahtar] ?? TABLO.en[anahtar];

/**
 * iOS `String(format:)` karşılığı: `%@` sırayla, `%N$@` konumla (iOS 363 `kalem.diger` = `%1$@x %2$@`);
 * şablon önce `sayiEkiDuzelt` kapısından geçer (TR sayı eki tek yardımcı, nöbet `tr_sayi_eki` S2).
 */
export const cTf = (anahtar: string, ...degerler: string[]): string => {
  let sira = 0;
  return sayiEkiDuzelt(cT(anahtar) ?? anahtar, degerler, skDil()).replace(/%(?:(\d+)\$)?@/g, (_, konum: string | undefined) =>
    String(degerler[konum ? Number(konum) - 1 : sira++] ?? ''),
  );
};
