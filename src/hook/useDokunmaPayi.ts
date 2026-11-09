/**
 * Ölçülen dokunma payı — RN X94b (X76 R6'nın geri/başlık rolü).
 *
 * `dokunmaPayi(boy, gen)` görsel ölçüyü 44 dp'ye tamamlar, ama başlık metni
 * taşıyan geri düğmelerinde boy yazı tipine ve dile bağlı; sabit sayı yalan
 * söyler. Bu kanca düğmenin GERÇEK yerleşim ölçüsünü okur ve payı ondan
 * hesaplar: görünen boy aynı kalır, basılabilir alan en az 44 × 44 olur.
 *
 * Android dokunuşu en üstteki kardeşe verir: payın üstüne binen komşu (✦ ikon,
 * başlık yazısı) dokunuşu yutar (X94b ölçümü, mağaza geri). `ustte` düğmeyi
 * kardeşlerinin üstüne alır; çizim sırası görsel olarak değişmez.
 */
import { useCallback, useState } from 'react';
import type { Insets, LayoutChangeEvent, ViewStyle } from 'react-native';

const USTTE: ViewStyle = { zIndex: 1 };
import { dokunmaPayi } from '../utils/metrics';

export function useDokunmaPayi(): {
  onLayout: (e: LayoutChangeEvent) => void;
  hitSlop: Insets | undefined;
  ustte: ViewStyle;
} {
  const [hitSlop, setHitSlop] = useState<Insets | undefined>(undefined);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setHitSlop(dokunmaPayi(height, width));
  }, []);
  return { onLayout, hitSlop, ustte: USTTE };
}
