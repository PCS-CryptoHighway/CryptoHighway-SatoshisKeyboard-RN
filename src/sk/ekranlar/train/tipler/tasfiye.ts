/**
 * Kalıp `tasfiye` sözleşmesi (R-P, TRAIN-ESLIK K6) — Tasfiye (P08): kaldıraçlı pozisyon ve tasfiye çizgisi; sefer pozisyonla biter (KARAR 39). Server `tasfiyeEki`, iOS `SKKalipTasfiye`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type TasfiyeGorunurDurum,
  type TasfiyeOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'tasfiye',
  dersler: {
    P08: {
      gorunur: 'TasfiyeGorunurDurum',
      onizleme: 'TasfiyeOnizlemeDto',
      onizlemeSorgusu: 'TasfiyeOnizlemeSorgusu',
      sonuc: 'TasfiyeSonuc',
      karne: 'TasfiyeKarnesi',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('TasfiyeGorunurDurum');
export const onizlemeOku = okuyucu('TasfiyeOnizlemeDto');
export const onizlemeSorgusuOku = okuyucu('TasfiyeOnizlemeSorgusu');
export const sonucOku = okuyucu('TasfiyeSonuc');
export const karneOku = okuyucu('TasfiyeKarnesi');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = {
  kalip: 'tasfiye';
  ders: 'P08';
  veri: TasfiyeGorunurDurum;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P08') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'tasfiye', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = {
  kalip: 'tasfiye';
  ders: 'P08';
  veri: TasfiyeOnizlemeDto;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P08') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'tasfiye', ders, veri } : null;
  }
  return null;
};
