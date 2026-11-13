/**
 * Kalıp `akis` sözleşmesi (R-P, TRAIN-ESLIK K6) — Akış (P18): alıcı akışının birikimli farkı, pencere pencere okunur. Server `akisEki`, iOS `SKKalipAkis`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type AkisGorunurDurum,
  type AkisOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'akis',
  dersler: {
    P18: {
      gorunur: 'AkisGorunurDurum',
      onizleme: 'AkisOnizlemeDto',
      karar: 'AkisKarari',
      karne: 'AkisKarnesi',
      izleme: 'p18Izleme',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('AkisGorunurDurum');
export const onizlemeOku = okuyucu('AkisOnizlemeDto');
export const kararOku = okuyucu('AkisKarari');
export const karneOku = okuyucu('AkisKarnesi');
/** seferin izlemesi (SeferDto.p18Izleme). */
export const izlemeOku = okuyucu('P18Izleme');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = { kalip: 'akis'; ders: 'P18'; veri: AkisGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P18') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'akis', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = { kalip: 'akis'; ders: 'P18'; veri: AkisOnizlemeDto };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P18') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'akis', ders, veri } : null;
  }
  return null;
};
