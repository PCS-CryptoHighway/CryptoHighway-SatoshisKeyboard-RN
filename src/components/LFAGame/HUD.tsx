/**
 * HUD - Heads-Up Display for LFA game
 *
 * OPTIMIZED: Uses AnimatedComboText and AnimatedOverloadText for zero re-render updates
 * Only CPS, CPT, and momentum timer cause React re-renders (infrequent)
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { moderateScale, verticalScale } from '../../utils/metrics';
import {
  useLFAGameStore,
  ITEM_COLORS,
  MOMENTUM_IDLE_TIMEOUT_MS,
} from '../../store/LFA/LFA3Store';
import { useLFAAnimatedValues } from '../../contexts/LFAAnimatedContext';
import AnimatedComboText from './AnimatedComboText';
import AnimatedOverloadText from './AnimatedOverloadText';

const HUD: React.FC = () => {
  const { t } = useTranslation();
  // SharedValues - NO re-renders when these change
  const { comboValue, overloadValue } = useLFAAnimatedValues();

  // These CAN cause re-renders but change infrequently
  const baseCps = useLFAGameStore(state => state.baseCps);
  const momentumCpsBonus = useLFAGameStore(state => state.momentumCpsBonus);
  const baseCpt = useLFAGameStore(state => state.baseCpt);
  const lastInteractionTime = useLFAGameStore(
    state => state.lastInteractionTime,
  );
  const equippedItems = useLFAGameStore(state => state.equippedItems);

  // Check if Momentum Lens is active
  const hasMomentum = equippedItems.some(
    item => item.type === 'momentum_lens' && item.isActive,
  );

  // Countdown timer state - updates every second
  const [countdown, setCountdown] = useState<number>(60);

  useEffect(() => {
    if (!hasMomentum || momentumCpsBonus === 0) {
      setCountdown(60);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Date.now() - lastInteractionTime;
      const remaining = Math.max(
        0,
        Math.ceil((MOMENTUM_IDLE_TIMEOUT_MS - elapsed) / 1000),
      );
      setCountdown(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [hasMomentum, momentumCpsBonus, lastInteractionTime]);

  return (
    <View style={styles.container}>
      {/* Combo Counter - ZERO RE-RENDER */}
      <View style={styles.comboContainer}>
        <Text style={styles.comboLabel}>COMBO</Text>
        <AnimatedComboText comboValue={comboValue} style={styles.comboValue} />
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        {/* CPS Display */}
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>CPS</Text>
          <View style={styles.cpsValueRow}>
            <Text style={styles.statValue}>{baseCps}</Text>
            {momentumCpsBonus > 0 && (
              <Text
                style={[styles.bonusText, { color: ITEM_COLORS.momentum_lens }]}
              >
                {' '}
                (+{momentumCpsBonus})
              </Text>
            )}
          </View>
        </View>

        {/* CPT Display */}
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>CPT</Text>
          <Text style={styles.statValue}>{baseCpt}</Text>
        </View>
      </View>

      {/* Momentum Timer */}
      {hasMomentum && momentumCpsBonus > 0 && countdown < 60 && (
        <View style={styles.momentumTimer}>
          <Text
            style={[styles.timerText, { color: ITEM_COLORS.momentum_lens }]}
          >
            {t('lfa.hud.momentum', { seconds: countdown })}
          </Text>
        </View>
      )}

      {/* USD Value - ZERO RE-RENDER */}
      <View style={styles.usdContainer}>
        <Text style={styles.usdLabel}>{t('lfa.hud.overloadValue')}</Text>
        <AnimatedOverloadText
          overloadValue={overloadValue}
          style={styles.usdValue}
        />
      </View>
    </View>
  );
};

export default HUD;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  comboContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(4),
  },
  comboLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: 'rgba(255, 255, 255, 0.5)',
    letterSpacing: 2,
  },
  comboValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(42),
    color: '#00FFFF',
    letterSpacing: 1,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 40,
    marginBottom: verticalScale(4),
  },
  statBox: {
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: 'rgba(255, 255, 255, 0.4)',
    letterSpacing: 1.5,
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: '#FFFFFF',
  },
  cpsValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bonusText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  momentumTimer: {
    marginBottom: verticalScale(4),
  },
  timerText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
  usdContainer: {
    alignItems: 'center',
  },
  usdLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(9),
    color: 'rgba(255, 255, 255, 0.4)',
    letterSpacing: 1.5,
  },
  usdValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: '#00FF41',
    textAlign: 'center',
  },
});
