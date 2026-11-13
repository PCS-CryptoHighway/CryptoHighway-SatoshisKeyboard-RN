/**
 * Kalıp `likidite` sözleşmesi (R-P, TRAIN-ESLIK K6) — Likidite (P07): emir defterinin derinliği, oyuncu dolumu tahmin eder. Server `likiditeEki`, iOS `SKKalipLikidite`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type LikiditeGorunurDurum,
  type LikiditeOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'likidite',
  dersler: {
    P07: { gorunur: 'LikiditeGorunurDurum', onizleme: 'LikiditeOnizlemeDto' },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('LikiditeGorunurDurum');
export const onizlemeOku = okuyucu('LikiditeOnizlemeDto');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = {
  kalip: 'likidite';
  ders: 'P07';
  veri: LikiditeGorunurDurum;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P07') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'likidite', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = {
  kalip: 'likidite';
  ders: 'P07';
  veri: LikiditeOnizlemeDto;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P07') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'likidite', ders, veri } : null;
  }
  return null;
};
