/**
 * Kalıp `sikisma` sözleşmesi (R-P, TRAIN-ESLIK K6) — Sıkışma (P15): zorunlu akış; sunucunun çağrısında git, ters dön ya da geç. Server `sikismaEki`, iOS `SKKalipSikisma`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type SikismaGorunurDurum,
  type SikismaOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'sikisma',
  dersler: {
    P15: {
      gorunur: 'SikismaGorunurDurum',
      onizleme: 'SikismaOnizlemeDto',
      karar: 'SikismaKarari',
      sonuc: 'SikismaSonuc',
      karne: 'SikismaKarnesi',
      izleme: 'p15Izleme',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('SikismaGorunurDurum');
export const onizlemeOku = okuyucu('SikismaOnizlemeDto');
export const kararOku = okuyucu('SikismaKarari');
export const sonucOku = okuyucu('SikismaSonuc');
export const karneOku = okuyucu('SikismaKarnesi');
/** seferin izlemesi (SeferDto.p15Izleme). */
export const izlemeOku = okuyucu('P15Izleme');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = {
  kalip: 'sikisma';
  ders: 'P15';
  veri: SikismaGorunurDurum;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P15') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'sikisma', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = {
  kalip: 'sikisma';
  ders: 'P15';
  veri: SikismaOnizlemeDto;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P15') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'sikisma', ders, veri } : null;
  }
  return null;
};
