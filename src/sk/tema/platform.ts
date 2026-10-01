/**
 * Yazı ailesi → platform fontu (A-7, 2026-10-01).
 *
 * iOS üç aile konuşur (`SKYaziAilesi`): SF Mono · Inter · SF Pro. Android'de
 * SF ailesi YOKTUR (Apple'ın lisansı yalnız Apple platformları) — iOS'un
 * `eksikAile` kuralının Android karşılığı: en yakın SİSTEM ailesine düşer ve
 * düştüğü yer burada YAZILIDIR. Inter pakette (`src/assets/fonts`, 18 kesim).
 *
 *   aile     Android            iOS-RN (kullanılmaz, test/önizleme)
 *   sfMono   monospace          Menlo        (A-10 kabuğunun seçimi)
 *   sistem   sans-serif (Roboto) System
 *   inter    Inter-Regular/-Bold/-Black (her iki platform)
 *
 * ⚠ INTER'E `fontWeight` VERİLMEZ. Android `ReactFontManager` ağırlıklı bir
 *   istekte `fonts/<ad>_bold.ttf` arar; bulamazsa `Typeface.create(ad, BOLD)`a
 *   düşer ve o da SİSTEM sans'ını çizer — Inter-Bold yerine Roboto Bold.
 *   Ağırlık dosyanın kendisidir (1.3'ün `TYPOGRAPHY`si de böyle yazar).
 */
import { Platform } from 'react-native';
import type { SkYaziAilesi } from './cekirdek';

export type Agirlik = 400 | 700 | 900;
type Os = typeof Platform.OS;

const INTER: Record<Agirlik, string> = { 400: 'Inter-Regular', 700: 'Inter-Bold', 900: 'Inter-Black' };
const SISTEM_FONTU: Record<'android' | 'diger', Record<Exclude<SkYaziAilesi, 'inter'>, string>> = {
  android: { sfMono: 'monospace', sistem: 'sans-serif' },
  diger: { sfMono: 'Menlo', sistem: 'System' },
};

/** Bir aile + ağırlığın RN yazı stili (`fontFamily` · gerekiyorsa `fontWeight`). */
export const aileStili = (aile: SkYaziAilesi, agirlik: Agirlik, os: Os = Platform.OS) =>
  aile === 'inter'
    ? { fontFamily: INTER[agirlik] }
    : { fontFamily: SISTEM_FONTU[os === 'android' ? 'android' : 'diger'][aile], fontWeight: String(agirlik) as '400' | '700' | '900' };

/** Ters yön (ölçüm): RN stilinden aile + ağırlık. Tanınmayan font → `undefined`. */
export const aileCoz = (
  stil: { fontFamily?: string; fontWeight?: string | number },
  os: Os = Platform.OS,
): { aile: SkYaziAilesi; agirlik: number } | undefined => {
  const inter = (Object.entries(INTER) as [string, string][]).find(([, ad]) => ad === stil.fontFamily);
  if (inter) return { aile: 'inter', agirlik: Number(inter[0]) };
  const tablo = SISTEM_FONTU[os === 'android' ? 'android' : 'diger'];
  const aile = (Object.keys(tablo) as Exclude<SkYaziAilesi, 'inter'>[]).find(a => tablo[a] === stil.fontFamily);
  return aile ? { aile, agirlik: Number(stil.fontWeight ?? 400) } : undefined;
};
