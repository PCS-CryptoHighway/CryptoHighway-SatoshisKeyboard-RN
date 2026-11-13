/**
 * Kalıp `kabul-ret` sözleşmesi (R-P, TRAIN-ESLIK K6) — Kabul-ret (P17): işaretlenen seviye, piyasa kabul ya da ret eder. Server `kabulRetEki`, iOS `SKKalipKabulRet`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type KabulRetGorunurDurum,
  type KabulRetOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'kabul-ret',
  dersler: {
    P17: {
      gorunur: 'KabulRetGorunurDurum',
      onizleme: 'KabulRetOnizlemeDto',
      onizlemeSorgusu: 'KabulRetOnizlemeSorgusu',
      karar: 'KabulRetKarari',
      turKarnesi: 'KabulRetTurKarnesi',
      karne: 'KabulRetKarnesi',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('KabulRetGorunurDurum');
export const onizlemeOku = okuyucu('KabulRetOnizlemeDto');
export const onizlemeSorgusuOku = okuyucu('KabulRetOnizlemeSorgusu');
export const kararOku = okuyucu('KabulRetKarari');
export const turKarnesiOku = okuyucu('KabulRetTurKarnesi');
export const karneOku = okuyucu('KabulRetKarnesi');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = {
  kalip: 'kabul-ret';
  ders: 'P17';
  veri: KabulRetGorunurDurum;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P17') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'kabul-ret', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = {
  kalip: 'kabul-ret';
  ders: 'P17';
  veri: KabulRetOnizlemeDto;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P17') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'kabul-ret', ders, veri } : null;
  }
  return null;
};
