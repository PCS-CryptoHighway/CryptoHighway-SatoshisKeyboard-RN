/**
 * Haptik (A-10) — iOS `hapticFeedback(style:)` karşılığı, tek yerde.
 * Kural iOS'unki: dokunuş `.light`, dünya değişimi `.medium`; fren yutunca
 * his YOK (Reader 2026-09-24). `uyari` = iOS `HapticManager.fire(.warning)`
 * (kapısı kapalı ray çipi, `SKRaySatiri.kapaliSoyle`).
 */
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const AYAR = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

export const his = (tur: 'light' | 'medium' | 'uyari' = 'medium') => {
  try {
    ReactNativeHapticFeedback.trigger(
      tur === 'uyari' ? 'notificationWarning' : tur === 'light' ? 'impactLight' : 'impactMedium',
      AYAR,
    );
  } catch {}
};
