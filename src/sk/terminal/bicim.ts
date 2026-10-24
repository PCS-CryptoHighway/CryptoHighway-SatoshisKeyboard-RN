/**
 * Terminalin sayı ve ad biçimleri (A-9) — iOS karşılıkları BİREBİR:
 *   · `fiyat` · `fiyatIkiHane` · `yuzde`                  ← `SKSanalDolar`
 *   · `kaldiracYazisi` · `klavyeAdi` · `kademe`          ← `SKKlavyeMerdiveni` · `SKAjan.kademe`
 *   · `once` · `tarihMs`                                 ← `SKZamanYazisi`
 *
 * SANAL $ TUTARI BURADA YAZILMAZ (KARAR 52 R1): `metin` · `isaretli` · `kisa`
 * tek modülde, `dil` zorunlu — `src/sk/para/sanalDolar.ts`. Fiyat, yüzde ve
 * kaldıraç (KARAR 52 i · KARAR 62 · R-K6) TEK sayı biçimleyicisine devreder:
 * `src/sk/sayi/sayi.ts`, `dil` zorunlu (TR `$81.108,11` · `+%1,25` · `1,0x`).
 * `sabitOndalik` ve `kisaSayi` en-US kalır: ikisi de para/ölçek yardımcısıdır,
 * oyuncu metni çağıranı yok (R-K6 ölçümü).
 *
 * "P1X" adı hiçbir yerde görünmez (h.34; kaynak izi BK6RHSEH'nin SK yarısı).
 */
import { grupla } from '../para/sanalDolar';
import { fiyatBasamagi, fiyatDolar, kaldiracMetni, sayiMetni, yuzdeMetni, type SayiDili } from '../sayi/sayi';

export { fiyatBasamagi };

const gruplu = (tam: string): string => grupla(tam, ',');

/** `abs(x)`i `basamak` ondalıkla, yarım YUKARI (sıfırdan uzağa), gruplu yazar. */
export const sabitOndalik = (x: number, basamak: number): string => {
  // `1.005 × 100 = 100.4999…` tuzağı: ondalık kaydırma üs gösterimiyle yapılır
  // (ikili çarpım yok), böylece yarım gerçekten YUKARI gider.
  const kaydir = (v: number, us: number) => {
    const [govde, ust = '0'] = String(v).split('e');
    return Number(`${govde}e${Number(ust) + us}`);
  };
  const yuvarlanmis = kaydir(Math.round(kaydir(Math.abs(x), basamak)), -basamak);
  const [tam, ondalik] = yuvarlanmis.toFixed(basamak).split('.');
  return ondalik ? `${gruplu(tam)}.${ondalik}` : gruplu(tam);
};

/**
 * Piyasa fiyatı, iki hane: EN `$81,100.00` · TR `$81.100,00` (pazar
 * listesinin canlı fiyatı). Sanal $ tutarı DEĞİL — tutar `sanalDolar.metin`.
 */
export const fiyatIkiHane = (f: number, dil: SayiDili): string => {
  const g = sayiMetni(f, dil, { min: 2, max: 2 });
  if (g === '—') return g;
  return g.startsWith('-') ? `-$${g.slice(1)}` : `$${g}`;
};

/** EN `+1.25%` · `-0.40%` · `0.00%` — TR `+%1,25` · `-%0,40` · `%0,00` (sıfır işaretsiz). */
export const yuzde = (pct: number, dil: SayiDili): string => yuzdeMetni(pct, dil);

/** Piyasa fiyatı: EN `$81,100.00` · `$1.234` · `$0.33210` — TR `$81.100,00` · `$1,234`. */
export const fiyat = (f: number, dil: SayiDili): string => fiyatDolar(f, dil);

/** iOS `formatToShortNumber` (kayıp yönü: AŞAĞI; 1000 altı tam ya da ≤ 2 ondalık, aşağı). */
export const kisaSayi = (num: number): string => {
  if (Number.isNaN(num)) return '0';
  const mutlak = Math.abs(num);
  if (mutlak < 1000) {
    if (Math.floor(num) === num) return String(Math.trunc(num));
    const asagi = Math.floor(num * 100) / 100;
    return String(Number(asagi.toFixed(2)));
  }
  const ekler = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N'];
  let kat = Math.floor(Math.log10(mutlak) / 3);
  if (kat >= ekler.length) kat = ekler.length - 1;
  if (kat < 0) kat = 0;
  let yuvarlanmis = Math.floor((num / 1000 ** kat) * 10) / 10;
  if (yuvarlanmis >= 1000) yuvarlanmis = 999.9;
  else if (yuvarlanmis <= -1000) yuvarlanmis = -999.9;
  const s = yuvarlanmis.toFixed(1);
  return (s.endsWith('.0') ? s.slice(0, -2) : s) + ekler[kat];
};

// ── Klavye merdiveni (iOS `SKKlavyeMerdiveni`) ─────────────────────────
export type Kademe = 'standard' | 'paragon' | 'ancient' | 'legendary' | 'ancient-legendary' | 'primal' | 'pal';

export const BANTLAR: ReadonlyArray<{ id: Kademe; ad: string; baslangic: number; bitis: number }> = [
  { id: 'standard', ad: 'Standard', baslangic: 1, bitis: 2 },
  { id: 'paragon', ad: 'Paragon', baslangic: 2, bitis: 10 },
  { id: 'ancient', ad: 'Ancient', baslangic: 10, bitis: 25 },
  { id: 'legendary', ad: 'Legendary', baslangic: 25, bitis: 50 },
  { id: 'ancient-legendary', ad: 'Ancient Legendary', baslangic: 50, bitis: 125 },
  { id: 'primal', ad: 'Primal', baslangic: 125, bitis: 250 },
  { id: 'pal', ad: 'Primal Ancient Legendary', baslangic: 250, bitis: 250 },
];

/** KARAR 62: EN `2.0x` · TR `2,0x`. */
export const kaldiracYazisi = (x: number, dil: SayiDili): string => kaldiracMetni(x, dil, 1);

/** iOS `SKAjan.kademe(kaldirac:)` — sunucunun kaldıracından bant. */
export const kademe = (x: number | null | undefined): Kademe | null => {
  if (x == null || !(x > 0)) return null;
  for (const b of BANTLAR) if (x >= b.baslangic && (x < b.bitis || b.id === 'pal')) return b.id;
  return null;
};

/** iOS `SKKlavyeMerdiveni.kaldirac(kademe, arti)`: bandın başı + 0,1 × artı, tek haneye yuvarlı (Blok 279). */
export const merdivenKaldiraci = (k: Kademe, arti: number): number =>
  Math.round((BANTLAR.find(b => b.id === k)!.baslangic + 0.1 * arti) * 10) / 10;

/** iOS `SKKlavyeMerdiveni.klavyeAdi` (artı bugün 0: kuşanılan klavye M2'de). */
export const klavyeAdi = (k: Kademe, arti = 0): string =>
  k === 'pal'
    ? "Satoshi's Keyboard Primal Ancient Legendary"
    : `Satoshi's Keyboard ${BANTLAR.find(b => b.id === k)!.ad} +${arti}`;

// ── Zaman (iOS `SKZamanYazisi`) ────────────────────────────────────────
/** ISO-8601 → ms; çözülemezse `null` (uydurma tarih yok). */
export const tarihMs = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
};

/** "3m" · "2h" · "1d" · "now" (`simdiMetni` dil tablosundan gelir). */
export const once = (iso: string, simdiMetni: string, simdi = Date.now()): string => {
  const t = tarihMs(iso);
  if (t === null) return '—';
  const sn = Math.max(0, Math.floor((simdi - t) / 1000));
  if (sn < 60) return simdiMetni;
  if (sn < 3600) return `${Math.floor(sn / 60)}m`;
  if (sn < 86_400) return `${Math.floor(sn / 3600)}h`;
  return `${Math.floor(sn / 86_400)}d`;
};

/**
 * Oyuncu yazımı → kanonik ondalık metin (noktalı, binliksiz), yazarken: "1.234,5" → "1234.5" ·
 * "1,234.5" → "1234.5" · "12," → "12." · "12,0" → "12.0" (sondaki ayraç ve sıfırlar korunur).
 * Rakam ve ayraç dışı her şey düşer. TR klavyenin ondalık tuşu `,` basar (Blok 450).
 */
export const girdiKanonik = (s: string): string => {
  const t = s.replace(/[^0-9.,]/g, '');
  const v = t.lastIndexOf(',');
  const n = t.lastIndexOf('.');
  if (v >= 0 && (n < 0 || v > n)) {
    // Son ayraç virgül: ondalıktır; noktalar binliktir.
    return t.slice(0, v).replace(/[.,]/g, '') + '.' + t.slice(v + 1).replace(/[.,]/g, '');
  }
  return t.replace(/,/g, '');
};

/** Oyuncu yazımı → sayı: "1,250.50" · "1250,5" · "1250" (iOS `SKTerminalDurumu.sayi`). */
export const girdiSayisi = (s: string): number | null => {
  const t = s.replace(/\s/g, '');
  if (!t) return null;
  if (/[^0-9.,]/.test(t)) return null;
  const temiz = girdiKanonik(t);
  if (!/^\d*\.?\d*$/.test(temiz) || temiz === '.' || temiz === '') return null;
  const d = Number(temiz);
  return Number.isFinite(d) && d >= 0 ? d : null;
};
