import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * iOS `@Environment(\.accessibilityReduceMotion)` — sistem ayarı, canlı.
 * (Reanimated'ın `useReducedMotion`ı yalnız açılış anını okur ve jest
 * sahtesinde yoktur; RN'in kendi kapısı ikisini de karşılar.)
 */
export const useAzHareket = (): boolean => {
  const [az, setAz] = useState(false);
  useEffect(() => {
    let canli = true;
    // Varsayılan `false`; yalnız AÇIKSA yazılır (gereksiz ikinci çizim yok).
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => {
        if (canli && v) setAz(true);
      })
      .catch(() => {});
    const abone = AccessibilityInfo.addEventListener('reduceMotionChanged', setAz);
    return () => {
      canli = false;
      abone?.remove?.();
    };
  }, []);
  return az;
};
