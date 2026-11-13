/**
 * Kalıp `tp-sl-tur` sözleşmesi (R-P, TRAIN-ESLIK K6) — TP/SL turu (P01 · P05 · P11 · P12): tek tur, stop ve hedefi sunucu fiyatlar; dört ders, tek şekil. Server `tpSlEki`, iOS `SKKalipTpSlTur`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type P01OnizlemeDto,
  type P11OnizlemeDto,
  type P12OnizlemeDto,
  type TpSlGorunurDurum,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'tp-sl-tur',
  dersler: {
    P01: {
      gorunur: 'TpSlGorunurDurum',
      onizleme: 'P01OnizlemeDto',
      onizlemeSorgusu: 'OnizlemeSorgusu',
    },
    P05: { gorunur: 'TpSlGorunurDurum', izleme: 'p05Olcer' },
    P11: {
      gorunur: 'TpSlGorunurDurum',
      onizleme: 'P11OnizlemeDto',
      onizlemeSorgusu: 'P11OnizlemeSorgusu',
    },
    P12: {
      gorunur: 'TpSlGorunurDurum',
      onizleme: 'P12OnizlemeDto',
      onizlemeSorgusu: 'P12OnizlemeSorgusu',
    },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('TpSlGorunurDurum');
export const onizlemeOku = {
  P01: okuyucu('P01OnizlemeDto'),
  P11: okuyucu('P11OnizlemeDto'),
  P12: okuyucu('P12OnizlemeDto'),
} as const;
export const onizlemeSorgusuOku = {
  P01: okuyucu('OnizlemeSorgusu'),
  P11: okuyucu('P11OnizlemeSorgusu'),
  P12: okuyucu('P12OnizlemeSorgusu'),
} as const;
/** p05 ölçer satırı (SeferDto.p05Olcer[i]). */
export const izlemeOku = okuyucu('P05OlcerSatiri');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur =
  | { kalip: 'tp-sl-tur'; ders: 'P01'; veri: TpSlGorunurDurum }
  | { kalip: 'tp-sl-tur'; ders: 'P05'; veri: TpSlGorunurDurum }
  | { kalip: 'tp-sl-tur'; ders: 'P11'; veri: TpSlGorunurDurum }
  | { kalip: 'tp-sl-tur'; ders: 'P12'; veri: TpSlGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P01') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  if (ders === 'P05') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  if (ders === 'P11') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  if (ders === 'P12') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  return null;
};

/** `GET /sefer/:id/onizleme` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Onizleme =
  | { kalip: 'tp-sl-tur'; ders: 'P01'; veri: P01OnizlemeDto }
  | { kalip: 'tp-sl-tur'; ders: 'P11'; veri: P11OnizlemeDto }
  | { kalip: 'tp-sl-tur'; ders: 'P12'; veri: P12OnizlemeDto };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const onizlemeEtiketle = (ders: string, v: unknown): Onizleme | null => {
  if (ders === 'P01') {
    const veri = onizlemeOku.P01(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  if (ders === 'P11') {
    const veri = onizlemeOku.P11(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  if (ders === 'P12') {
    const veri = onizlemeOku.P12(v);
    return veri ? { kalip: 'tp-sl-tur', ders, veri } : null;
  }
  return null;
};
