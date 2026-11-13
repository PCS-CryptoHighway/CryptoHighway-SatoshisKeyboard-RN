/**
 * Kalıp `cagri` sözleşmesi (R-P, TRAIN-ESLIK K6) — Çağrı (P03): sunucu kırılımı çağırır, oyuncu ona göre puanlanır. Server `cagriEki`, iOS `SKKalipCagri`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type CagriGorunurDurum,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'cagri',
  dersler: {
    P03: { gorunur: 'CagriGorunurDurum', izleme: 'p03Izleme' },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('CagriGorunurDurum');
/** seferin izleme satırı (SeferDto.p03Izleme[i], Server 542 · KARAR 146). */
export const izlemeOku = okuyucu('P03IzlemeSatiri');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = { kalip: 'cagri'; ders: 'P03'; veri: CagriGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P03') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'cagri', ders, veri } : null;
  }
  return null;
};
