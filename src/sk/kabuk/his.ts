/**
 * Haptik (A-10) — iOS `hapticFeedback(style:)` karşılığı, tek yerde.
 * Kural iOS'unki: dokunuş `.light`, dünya değişimi `.medium`; fren yutunca
 * his YOK (Reader 2026-09-24).
 */
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const AYAR = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

export const his = (tur: 'light' | 'medium' = 'medium') => {
  try {
    ReactNativeHapticFeedback.trigger(tur === 'light' ? 'impactLight' : 'impactMedium', AYAR);
  } catch {}
};
