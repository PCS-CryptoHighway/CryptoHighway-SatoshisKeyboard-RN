/**
 * Kalıp `ikili` sözleşmesi (R-P, TRAIN-ESLIK K6) — İkili (P10): iki coin, tek korelasyon tahmini, günlük kapanışlarla puanlanır. Server `ikiliEki`, iOS `SKKalipIkili`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type IkiliGorunurDurum,
  type IkiliOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'ikili',
  dersler: {
    P10: {
      gorunur: 'IkiliGorunurDurum',
      onizleme: 'IkiliOnizlemeDto',
      onizlemeSorgusu: 'IkiliOnizlemeSorgusu',
      karar: 'IkiliKararGovdesi',
      ret: 'IkiliKilitReddi',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('IkiliGorunurDurum');
export const onizlemeOku = okuyucu('IkiliOnizlemeDto');
export const onizlemeSorgusuOku = okuyucu('IkiliOnizlemeSorgusu');
export const kararOku = okuyucu('IkiliKararGovdesi');
export const retOku = okuyucu('IkiliKilitReddi');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = { kalip: 'ikili'; ders: 'P10'; veri: IkiliGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P10') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'ikili', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = { kalip: 'ikili'; ders: 'P10'; veri: IkiliOnizlemeDto };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P10') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'ikili', ders, veri } : null;
  }
  return null;
};
