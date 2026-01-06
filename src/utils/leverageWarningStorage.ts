import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'leverage_warning_dismissed_at';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * 30 gün içinde uyarı gösterilmemişse true döner
 */
export const shouldShowLeverageWarning = async (): Promise<boolean> => {
  try {
    const dismissedAt = await AsyncStorage.getItem(STORAGE_KEY);
    if (!dismissedAt) return true;

    const dismissedTime = parseInt(dismissedAt, 10);
    const now = Date.now();
    const elapsed = now - dismissedTime;

    // 30 gün geçtiyse tekrar göster
    return elapsed >= THIRTY_DAYS_MS;
  } catch {
    return true;
  }
};

/**
 * 30 gün boyunca uyarıyı gösterme
 */
export const dismissLeverageWarningFor30Days = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, Date.now().toString());
  } catch (error) {
    console.error('Failed to save leverage warning dismissal:', error);
  }
};
