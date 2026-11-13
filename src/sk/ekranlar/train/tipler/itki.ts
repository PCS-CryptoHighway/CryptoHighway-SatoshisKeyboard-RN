/**
 * Kalıp `itki` sözleşmesi (R-P, TRAIN-ESLIK K6) — İtki (P16): itki mumu ve ardından gelen yol. Server `itkiEki`, iOS `SKKalipItki`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type ItkiGorunurDurum,
  type ItkiOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'itki',
  dersler: {
    P16: {
      gorunur: 'ItkiGorunurDurum',
      onizleme: 'ItkiOnizlemeDto',
      karar: 'ItkiKarari',
      sonuc: 'ItkiSonuc',
      karne: 'ItkiKarnesi',
      izleme: 'p16Izleme',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('ItkiGorunurDurum');
export const onizlemeOku = okuyucu('ItkiOnizlemeDto');
export const kararOku = okuyucu('ItkiKarari');
export const sonucOku = okuyucu('ItkiSonuc');
export const karneOku = okuyucu('ItkiKarnesi');
/** seferin izlemesi (SeferDto.p16Izleme). */
export const izlemeOku = okuyucu('P16Izleme');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = { kalip: 'itki'; ders: 'P16'; veri: ItkiGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P16') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'itki', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme = { kalip: 'itki'; ders: 'P16'; veri: ItkiOnizlemeDto };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P16') {
    const veri = onizlemeOku(v);
    return veri ? { kalip: 'itki', ders, veri } : null;
  }
  return null;
};
