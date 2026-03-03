import { useCallback } from 'react';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const OPTIONS = { ignoreAndroidSystemSettings: false, enableVibrateFallback: true };

export function useGameHaptics() {
  const triggerDrop = useCallback(() => {
    ReactNativeHapticFeedback.trigger('impactLight', OPTIONS);
  }, []);

  const triggerMerge = useCallback((tier: number) => {
    if (tier >= 7) {
      ReactNativeHapticFeedback.trigger('notificationSuccess', OPTIONS);
    } else if (tier >= 4) {
      ReactNativeHapticFeedback.trigger('impactMedium', OPTIONS);
    } else {
      ReactNativeHapticFeedback.trigger('impactLight', OPTIONS);
    }
  }, []);

  const triggerGameOver = useCallback(() => {
    ReactNativeHapticFeedback.trigger('notificationError', OPTIONS);
  }, []);

  return { triggerDrop, triggerMerge, triggerGameOver };
}
