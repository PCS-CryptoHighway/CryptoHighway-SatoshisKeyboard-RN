/**
 * Defterlerin SAYI ve TARİH biçimi (A-17) — iOS `TrueScale` + `DateFormatter(.medium)`.
 *
 * ⚠ PARA `number`A UĞRAMAZ: sunucu ondalığı DİZE gönderir ve iOS `Decimal`la
 *   biçimler (`TrueScale.exactMoney(_ s: String?)`). Burada da dize üzerinde
 *   çalışılır: tam kısım gruplanır, kesir 2 haneye AŞAĞI (floor) yuvarlanır —
 *   iOS `roundingMode = .floor`. Hiçbir yuvarlama oyuncunun lehine olamaz.
 */
import { skDil } from '../../../kabuk/dil';
import { AYRAC, type SayiDili } from '../../../sayi/sayi';
import { grupla as gruplaAyracla } from '../../../para/sanalDolar';

/** Ayraç oyuncunun dili (KARAR 52 i): EN `1,234.56` · TR `1.234,56` — rakamlar dizeden, float yok. */
const grupla = (tam: string, dil: SayiDili): string => gruplaAyracla(tam, AYRAC[dil].binlik);

/** "12.345" → { negatif, tam: "12", kesir: "345" }; okunamazsa `null`. */
const ondalikAyir = (ham: string): { negatif: boolean; tam: string; kesir: string } | null => {
  const s = ham.trim();
  const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!m || (m[2] === '' && (m[3] ?? '') === '')) return null;
  let tam = m[2] || '0';
  let kesir = m[3] ?? '';
  const us = m[4] ? Number(m[4]) : 0;
  // Bilimsel gösterim (sunucu nadiren `1e-7` gönderir): ondalık noktayı kaydır.
  if (us > 0) {
    kesir = kesir.padEnd(us, '0');
    tam = tam + kesir.slice(0, us);
    kesir = kesir.slice(us);
  } else if (us < 0) {
    tam = tam.padStart(-us + 1, '0');
    kesir = tam.slice(tam.length + us) + kesir;
    tam = tam.slice(0, tam.length + us);
  }
  tam = tam.replace(/^0+(?=\d)/, '');
  return { negatif: m[1] === '-', tam, kesir };
};

/** Pozitif tam+kesir dizesine 0,01 ekler (floor'un negatif tarafı için). */
const birKurusEkle = (tam: string, kesir2: string): [string, string] => {
  // Basamak basamak elle toplama: `number` 2^53 üstünde sessizce yuvarlar.
  const b = (tam + kesir2).split('');
  let i = b.length - 1;
  while (i >= 0 && b[i] === '9') b[i--] = '0';
  if (i < 0) b.unshift('1');
  else b[i] = String(Number(b[i]) + 1);
  const toplam = b.join('').padStart(3, '0');
  return [toplam.slice(0, -2), toplam.slice(-2)];
};

/** iOS `TrueScale.exactMoney(_ s: String?)` — "12.340000000000002" → "12.34" (TR "12,34"). */
export const kesinPara = (ham: string | number | null | undefined, dil: SayiDili): string => {
  const { ondalik } = AYRAC[dil];
  if (ham === null || ham === undefined) return `0${ondalik}00`;
  const p = ondalikAyir(String(ham));
  if (!p) return `0${ondalik}00`;
  let tam = p.tam;
  let kesir2 = p.kesir.slice(0, 2).padEnd(2, '0');
  const artik = /[1-9]/.test(p.kesir.slice(2));
  // floor: negatifte kesilen artık sayıyı daha da küçültür.
  if (p.negatif && artik) [tam, kesir2] = birKurusEkle(tam, kesir2);
  const sifirMi = /^0*$/.test(tam) && kesir2 === '00';
  return `${p.negatif && !sifirMi ? '-' : ''}${grupla(tam || '0', dil)}${ondalik}${kesir2}`;
};

/** iOS `TrueScale.exactAmount(_ s: String?)` — tam sayıysa kesir yok, değilse ≤ 2 hane (floor). */
export const kesinMiktar = (ham: string | number | null | undefined, dil: SayiDili): string => {
  if (ham === null || ham === undefined) return '0';
  const s = String(ham).trim();
  if (!s) return '0';
  const p = ondalikAyir(s);
  if (!p) return s; // iOS: okunamazsa ham dize aynen (uydurma sayıdan iyidir)
  let tam = p.tam;
  let kesir2 = p.kesir.slice(0, 2).padEnd(2, '0');
  if (p.negatif && /[1-9]/.test(p.kesir.slice(2))) [tam, kesir2] = birKurusEkle(tam, kesir2);
  const kesir = kesir2.replace(/0+$/, '');
  const sifirMi = /^0*$/.test(tam) && kesir === '';
  return `${p.negatif && !sifirMi ? '-' : ''}${grupla(tam || '0', dil)}${kesir ? AYRAC[dil].ondalik + kesir : ''}`;
};

/** ISO-8601 — sunucunun kesirli saniyeli ve saniyesiz iki biçimi de (iOS köprüleri gibi). */
export const isoTarih = (ham: unknown): Date | null => {
  if (typeof ham !== 'string' || !ham) return null;
  const d = new Date(ham);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** iOS `DateFormatter(dateStyle: .medium, locale: AppLocale.code)` — "Oct 1, 2026" · "1 Eki 2026". */
export const gunYazisi = (t: Date): string => {
  const dil = skDil();
  try {
    return new Intl.DateTimeFormat(dil === 'tr' ? 'tr-TR' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(t);
  } catch {
    return t.toISOString().slice(0, 10);
  }
};
