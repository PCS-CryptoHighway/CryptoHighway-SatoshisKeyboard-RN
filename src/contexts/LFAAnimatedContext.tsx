/**
 * LFA Animated Values Context
 *
 * Provides SharedValues for combo and overloadValue that update on the UI thread
 * WITHOUT causing React re-renders. Components use AnimatedText to display these.
 */

import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import {
  useSharedValue,
  useDerivedValue,
  SharedValue,
} from 'react-native-reanimated';
import { useLFAGameStore } from '../store/LFA/LFAStore';

// Types
interface LFAAnimatedContextType {
  // SharedValues - update on UI thread, no re-renders
  comboValue: SharedValue<number>;
  overloadValue: SharedValue<number>;

  // Methods to update from JS thread
  addCombo: (amount: number) => void;
  setCombo: (value: number) => void;
  resetValues: () => void;
}

const LFAAnimatedContext = createContext<LFAAnimatedContextType | null>(null);

// Difficulty multiplier for USD conversion
const DIFFICULTY_MULTIPLIER = 1000;

interface LFAAnimatedProviderProps {
  children: React.ReactNode;
  getLaserInvestment: () => number;
}

export const LFAAnimatedProvider: React.FC<LFAAnimatedProviderProps> = ({
  children,
  getLaserInvestment,
}) => {
  // Core SharedValues
  const comboValue = useSharedValue(0);
  const laserInvestmentRef = useRef(0);

  // Derived overload value
  const overloadValue = useDerivedValue(() => {
    'worklet';
    const amortization = laserInvestmentRef.current * 0.5;
    const usdValue = (comboValue.value + amortization) / DIFFICULTY_MULTIPLIER;
    return Math.floor(usdValue * 100) / 100;
  }, []);

  // Sync combo from store on mount and subscribe to CPS tick updates
  useEffect(() => {
    // Initial sync
    const initialCombo = useLFAGameStore.getState().combo;
    comboValue.value = initialCombo;
    laserInvestmentRef.current = getLaserInvestment();

    // Subscribe to store combo changes (for CPS tick updates)
    const unsubscribe = useLFAGameStore.subscribe((state, prevState) => {
      // Update laser investment when lasers change
      if (state.ownedLasers !== prevState.ownedLasers) {
        laserInvestmentRef.current = getLaserInvestment();
      }

      // Sync combo from tick (CPS auto-increase only)
      // Note: Manual taps update SharedValue directly via addCombo
      if (state.combo !== prevState.combo && state.totalCps > 0) {
        comboValue.value = state.combo;
      }
    });

    return () => unsubscribe();
  }, [comboValue, getLaserInvestment]);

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
    overloadValue,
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
