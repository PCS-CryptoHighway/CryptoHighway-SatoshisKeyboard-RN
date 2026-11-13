/**
 * Kalıp `zamana-yayma` sözleşmesi (R-P, TRAIN-ESLIK K6) — Zamana yayma (P06 · P14): şimdi al ya da zamana yay; P06 parça, P14 adım (kip ders sabitlerinden, kimlikten değil). Server `zamanaYaymaEki`, iOS `SKKalipZamanaYayma`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type P14GorunurDurum,
  type P14OnizlemeDto,
  type ZamanaYaymaGorunurDurum,
  type ZamanaYaymaOnizlemeDto,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'zamana-yayma',
  dersler: {
    P06: {
      gorunur: 'ZamanaYaymaGorunurDurum',
      onizleme: 'ZamanaYaymaOnizlemeDto',
      onizlemeSorgusu: 'ZamanaYaymaOnizlemeSorgusu',
    },
    P14: {
      gorunur: 'P14GorunurDurum',
      onizleme: 'P14OnizlemeDto',
      onizlemeSorgusu: 'P14OnizlemeSorgusu',
      sonuc: 'P14Sonuc',
      karne: 'P14Karnesi',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = {
  P06: okuyucu('ZamanaYaymaGorunurDurum'),
  P14: okuyucu('P14GorunurDurum'),
} as const;
export const onizlemeOku = {
  P06: okuyucu('ZamanaYaymaOnizlemeDto'),
  P14: okuyucu('P14OnizlemeDto'),
} as const;
export const onizlemeSorgusuOku = {
  P06: okuyucu('ZamanaYaymaOnizlemeSorgusu'),
  P14: okuyucu('P14OnizlemeSorgusu'),
} as const;
export const sonucOku = { P14: okuyucu('P14Sonuc') } as const;
export const karneOku = { P14: okuyucu('P14Karnesi') } as const;

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur =
  | { kalip: 'zamana-yayma'; ders: 'P06'; veri: ZamanaYaymaGorunurDurum }
  | { kalip: 'zamana-yayma'; ders: 'P14'; veri: P14GorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P06') {
    const veri = gorunurOku.P06(v);
    return veri ? { kalip: 'zamana-yayma', ders, veri } : null;
  }
  if (ders === 'P14') {
    const veri = gorunurOku.P14(v);
    return veri ? { kalip: 'zamana-yayma', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme =
  | { kalip: 'zamana-yayma'; ders: 'P06'; veri: ZamanaYaymaOnizlemeDto }
  | { kalip: 'zamana-yayma'; ders: 'P14'; veri: P14OnizlemeDto };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P06') {
    const veri = onizlemeOku.P06(v);
    return veri ? { kalip: 'zamana-yayma', ders, veri } : null;
  }
  if (ders === 'P14') {
    const veri = onizlemeOku.P14(v);
    return veri ? { kalip: 'zamana-yayma', ders, veri } : null;
  }
  return null;
};
