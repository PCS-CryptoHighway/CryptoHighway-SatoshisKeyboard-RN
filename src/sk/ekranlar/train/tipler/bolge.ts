/**
 * Kalıp `bolge` sözleşmesi (R-P, TRAIN-ESLIK K6) — Bölge (P04): oyuncu bölge çizer, sunucu her ziyareti yargılar. Server `bolgeEki`, iOS `SKKalipBolge`.
 * Cevabın her parçası Server şemasının adıyla; tip ve biçim sınaması `train.schema.ts`ten üretilir
 * (`sozlesme/uret.mjs` → `sozlesme/sunucu.ts`). Listelenmeyen parçanın Server'da şeması yoktur: ekran yalnız ortak
 * alanları okur. Görünüm bu sayıları çizer, hiçbirini hesaplamaz (KARAR 61). Elle parser yok.
 */
import {
  okuyucu,
  type KalipSozlesmesi,
  type BolgeGorunurDurum,
} from '../sozlesme/sunucu';

export const SOZLESME = {
  kalip: 'bolge',
  dersler: {
    P04: { gorunur: 'BolgeGorunurDurum' },
  },
} as const satisfies KalipSozlesmesi;

export const gorunurOku = okuyucu('BolgeGorunurDurum');

/** `TurDto.gorunurDurum` — kalıp ve ders etiketli (ayrık birleşim; `kalip` alanı kalıbı söyler). */
export type Gorunur = { kalip: 'bolge'; ders: 'P04'; veri: BolgeGorunurDurum };
/** Dersin cevabını sınar ve etiketler; dersin bu parçası yoksa ya da cevap şekle uymazsa `null`. */
export const gorunurEtiketle = (ders: string, v: unknown): Gorunur | null => {
  if (ders === 'P04') {
    const veri = gorunurOku(v);
    return veri ? { kalip: 'bolge', ders, veri } : null;
  }
  return null;
};
