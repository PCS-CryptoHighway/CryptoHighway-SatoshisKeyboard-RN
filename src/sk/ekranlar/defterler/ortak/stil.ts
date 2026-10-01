/**
 * Defterlerin yazı ölçüsü (A-17) — iOS `.interOlcekli(normalize(n), weight:)` ve
 * `.monoOlcekli(...)`.
 *
 * iOS bu ekranlarda §0.3 rol tablosundan değil ekranın KENDİ ölçeğinden yazar
 * (20 başlık · 13 gövde · 12 · 11 · 10 · 9 mono). Aynı sayılar burada; ROL
 * adıyla toplanmıştır ki aynı rol her ekranda aynı görünsün (§0.3 rol kuralı).
 *
 * Inter ağırlığı DOSYADIR (`platform.ts` uyarısı: Android `fontWeight`la Inter
 * kesimini bulamaz, sistem sans'ına düşer). Medium/SemiBold kesimleri pakette var
 * (`android/app/src/main/assets/fonts/Inter-{Medium,SemiBold}.ttf`).
 */
import type { TextStyle } from 'react-native';
import { aileStili } from '../../../tema';

export type InterAgirlik = 'regular' | 'medium' | 'semibold' | 'bold';

const INTER_KESIM: Record<InterAgirlik, string> = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

/** iOS `Font.interOlcekli(size, relativeTo:, weight:)` — punto + kesim. */
export const inter = (punto: number, agirlik: InterAgirlik = 'regular'): TextStyle => ({
  fontFamily: INTER_KESIM[agirlik],
  fontSize: punto,
  includeFontPadding: false,
});

/** iOS `Font.monoOlcekli(size, …)` — SF Mono'nun Android karşılığı (`platform.ts`: monospace). */
export const mono = (punto: number, agirlik: 400 | 700 = 400): TextStyle => ({
  ...aileStili('sfMono', agirlik),
  fontSize: punto,
  fontVariant: ['tabular-nums'],
  includeFontPadding: false,
});

/** Defter ekranlarının ortak yazı rolleri (iOS çağrı yerlerindeki sayılar). */
export const DEFTER_YAZI = {
  /** Ekran başlığı — `interOlcekli(20, .title2, .bold)`. */
  ekranBasligi: inter(20, 'bold'),
  /** Alt başlık / kart gövdesi küçük — `interOlcekli(12, .caption, .regular)`. */
  altBaslik: inter(12, 'regular'),
  /** Kart başlığı (bant adı) — `interOlcekli(12, .caption, .bold)`. */
  bantBasligi: inter(12, 'bold'),
  /** Gövde cümlesi — `interOlcekli(13, .subheadline, .medium)`. */
  govde: inter(13, 'medium'),
  /** Satır değeri — `interOlcekli(12, .caption, .medium)`. */
  satirDegeri: inter(12, 'medium'),
  /** Küçük satır — `interOlcekli(11, .caption2, .regular)`. */
  kucuk: inter(11, 'regular'),
  /** Küçük kalın (sonuç etiketi) — `interOlcekli(11, .caption2, .bold)`. */
  kucukKalin: inter(11, 'bold'),
  /** Küçük orta — `interOlcekli(11, .caption2, .medium)`. */
  kucukOrta: inter(11, 'medium'),
  /** Dipnot — `interOlcekli(10, .caption2, .regular)`. */
  dipnot: inter(10, 'regular'),
  /** Mono dipnot — `monoOlcekli(9, .caption2)`. */
  monoDipnot: mono(9),
} as const;
