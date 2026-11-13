/**
 * Kalıp `rejim` sözleşmesi (R-P, TRAIN-ESLIK K6) — Rejim (P09): oyuncu rejim okumasını kilitler, sunucu saatler sonra puanlar. Server `rejimEki`, iOS `SKKalipRejim`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type RejimGorunurDurum,
  type RejimOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'rejim',
  dersler: {
    P09: {
      gorunur: 'RejimGorunurDurum',
      onizleme: 'RejimOnizlemeDto',
      ret: 'RejimKilitReddi',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('RejimGorunurDurum');
export const onizlemeOku = okuyucu('RejimOnizlemeDto');
export const retOku = okuyucu('RejimKilitReddi');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = { kalip: 'rejim'; ders: 'P09'; veri: RejimGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P09') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'rejim', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = { kalip: 'rejim'; ders: 'P09'; veri: RejimOnizlemeDto };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P09') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'rejim', ders, veri } : null;
  }
  return null;
};
