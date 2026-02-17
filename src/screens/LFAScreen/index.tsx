/**
 * LFAScreen - Main game screen for LFA (Laser Focus Again)
 *
 * OPTIMIZED: Uses LFAAnimatedProvider for SharedValue-based combo updates
 * This eliminates re-renders on tap for HUD components
 *
 * NOTE: Offline earnings are claimed automatically in LFAStore's onRehydrateStorage callback
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLFAGameStore } from '../../store/LFA/LFA3Store';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale } from '../../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LFAAnimatedProvider } from '../../contexts/LFAAnimatedContext';
import { TheCore } from '../../components/LFAGame';
import { HUD } from '../../components/LFAGame';
import { ControlDeck } from '../../components/LFAGame';
import { FloatingText } from '../../components/LFAGame';

const TICK_INTERVAL_MS = 250;

const LFAScreenContent: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tick = useLFAGameStore(state => state.tick);

  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Note: Offline earnings are now claimed automatically in onRehydrateStorage
  // when the store hydrates from AsyncStorage. No need to handle it here.

  // Start CPS tick loop
  // Read directly from store to avoid stale ref after hydration
  useEffect(() => {
    tickIntervalRef.current = setInterval(() => {
      // Get fresh value from store each tick to handle hydration
      const currentCps = useLFAGameStore.getState().totalCps;
      if (currentCps > 0) {
        tick(TICK_INTERVAL_MS / 1000);
      }
    }, TICK_INTERVAL_MS);

    return () => {
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
      }
    };
  }, [tick]);

  const handleOverloadComplete = useCallback((usdEarned: number) => {
    console.log(`Overload completed! Earned: $${usdEarned}`);
  }, []);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background, paddingTop: insets.top },
      ]}
    >
      <FloatingText />
      <View style={styles.hudSection}>
        <HUD />
      </View>
      <View style={styles.arenaSection}>
        <View style={styles.coreContainer}>
          <TheCore />
        </View>
      </View>
      <View style={styles.controlDeckSection}>
        <ControlDeck onOverloadComplete={handleOverloadComplete} />
      </View>
    </View>
  );
};

// Helper function to calculate laser investment for overload value
const getLaserInvestment = (): number => {
  const state = useLFAGameStore.getState();
  let investment = 0;
  ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).forEach(tier => {
    const count = state.ownedLasers[tier] || 0;
    // Use baseCost from store's calculateOverloadValue logic
    const baseCosts: Record<number, number> = {
      1: 10,
      2: 100,
      3: 500,
      4: 2500,
      5: 10000,
      6: 15,
      7: 150,
      8: 750,
      9: 3500,
      10: 15000,
    };
    const baseCost = baseCosts[tier] || 100;
    for (let i = 0; i < count; i++) {
      investment += Math.floor(baseCost * Math.pow(1.15, i));
    }
  });
  return investment;
};

// Main screen wrapped with AnimatedProvider
const LFAScreen: React.FC = () => {
  return (
    <LFAAnimatedProvider getLaserInvestment={getLaserInvestment}>
      <LFAScreenContent />
    </LFAAnimatedProvider>
  );
};

export default LFAScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: horizontalScale(16),
  },
  hudSection: {
    flex: 1,
    justifyContent: 'center',
  },
  arenaSection: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlDeckSection: {
    flex: 1,
    justifyContent: 'flex-start',
  },
});
