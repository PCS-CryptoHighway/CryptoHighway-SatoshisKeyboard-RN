/**
 * LFA Animated Values Context
 *
 * Provides a SharedValue for combo that updates on the UI thread WITHOUT
 * causing React re-renders. Components use AnimatedText to display it.
 * `overloadValue` ($ türevi) SİLİNDİ — istemci para hesaplamaz (KARAR 73).
 */

import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
} from 'react';
import { useSharedValue, SharedValue } from 'react-native-reanimated';
import { useLFAGameStore } from '../store/LFA/LFA3Store';

// Types
interface LFAAnimatedContextType {
  // SharedValues - update on UI thread, no re-renders
  comboValue: SharedValue<number>;

  // Methods to update from JS thread
  addCombo: (amount: number) => void;
  setCombo: (value: number) => void;
  resetValues: () => void;
}

const LFAAnimatedContext = createContext<LFAAnimatedContextType | null>(null);

interface LFAAnimatedProviderProps {
  children: React.ReactNode;
}

export const LFAAnimatedProvider: React.FC<LFAAnimatedProviderProps> = ({
  children,
}) => {
  // Core SharedValues
  const comboValue = useSharedValue(0);

  // Sync combo from store on mount and subscribe to all combo changes
  useEffect(() => {
    // Initial sync
    const initialCombo = useLFAGameStore.getState().combo;
    comboValue.value = initialCombo;

    // Subscribe to store combo changes - ALWAYS sync to prevent drift
    const unsubscribe = useLFAGameStore.subscribe(state => {
      // Always sync comboValue from store to prevent drift
      // This ensures HUD and UpgradeBody show the same value
      if (state.combo !== comboValue.value) {
        comboValue.value = state.combo;
      }
    });

    return () => unsubscribe();
  }, [comboValue]);

  // Methods to update values
  const addCombo = useCallback(
    (amount: number) => {
      comboValue.value = comboValue.value + amount;
    },
    [comboValue],
  );

  const setCombo = useCallback(
    (value: number) => {
      comboValue.value = value;
    },
    [comboValue],
  );

  const resetValues = useCallback(() => {
    comboValue.value = 0;
  }, [comboValue]);

  const contextValue: LFAAnimatedContextType = {
    comboValue,
    addCombo,
    setCombo,
    resetValues,
  };

  return (
    <LFAAnimatedContext.Provider value={contextValue}>
      {children}
    </LFAAnimatedContext.Provider>
  );
};

// Hook to use animated values
export const useLFAAnimatedValues = (): LFAAnimatedContextType => {
  const context = useContext(LFAAnimatedContext);
  if (!context) {
    throw new Error(
      'useLFAAnimatedValues must be used within LFAAnimatedProvider',
    );
  }
  return context;
};
