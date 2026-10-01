/**
 * CH ekranından SK dünyasına geçiş (A-12 · iOS #42).
 *
 * A-10 notu: *"CH `navigate('ModulePro')` SK'de aynı yığına iter, dünya
 * değiştirmez"*. SK'de bir CH ekranının "Pro'ya git" niyeti DÜNYA değişimidir:
 * kapsül tuşunun yaptığının aynısı (durum `dunyaSec` + sekme rotası, kök).
 * Classic'te bu fonksiyon çağrılmaz; çağıran `useSkIcinde()` ile dallanır.
 */
import { useSkDurum } from '../kabuk/durum';
import { dunyaRotasi } from '../kabuk/SkAltNavigator';
import type { SkDunyaAdi } from '../kabuk/sozlesme';

type Gezgin = { navigate: (ad: string, params?: object) => void };

export const skDunyayaGec = (navigation: unknown, dunya: SkDunyaAdi): void => {
  useSkDurum.getState().dunyaSec(dunya);
  (navigation as Gezgin).navigate(dunyaRotasi(dunya), { screen: 'SkKok' });
};
