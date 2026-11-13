/**
 * Kalıp `sinyal-seferi` sözleşmesi (R-P, TRAIN-ESLIK K6) — Sinyal seferi (P02): sunucu sinyal teklif eder, oyuncu boyutlar (teklifin kendisi `GET /sinyaller`, `servis.ts`). Server `p02Eki`, iOS `SKKalipSinyal`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type P02GorunurDurum,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'sinyal-seferi',
  dersler: {
    P02: { gorunur: 'P02GorunurDurum' },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('P02GorunurDurum');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = {
  kalip: 'sinyal-seferi';
  ders: 'P02';
  veri: P02GorunurDurum;
};
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P02') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'sinyal-seferi', ders, veri } : null;
  }
  return null;
};
