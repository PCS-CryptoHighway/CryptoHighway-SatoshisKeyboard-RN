/**
 * HUD - Heads-Up Display for LFA game
 *
 * OPTIMIZED: Uses AnimatedComboText and AnimatedOverloadText for zero re-render updates
 * Only CPS and CPT cause React re-renders (infrequent)
 * RN Blok 338 (KARAR 111): 1.3'ün eşya bonusu ve sayacı Server motorunda yok; HUD lazerlerin CPS/CPT'sini çizer.
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useLFAGameStore } from '../../store/LFA/LFA3Store';
import { useLFAAnimatedValues } from '../../contexts/LFAAnimatedContext';
import AnimatedComboText from './AnimatedComboText';

const HUD: React.FC = () => {
  const { t } = useTranslation();
  // SharedValues - NO re-renders when these change
  const { comboValue } = useLFAAnimatedValues();

  // These CAN cause re-renders but change infrequently
  const baseCps = useLFAGameStore(state => state.baseCps);
  const baseCpt = useLFAGameStore(state => state.baseCpt);

  return (
    <View style={styles.container}>
      {/* Combo Counter - ZERO RE-RENDER */}
      <View style={styles.comboContainer}>
        <Text style={styles.comboLabel}>{t('lfa.hud.combo')}</Text>
        <AnimatedComboText comboValue={comboValue} style={styles.comboValue} />
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        {/* CPS Display */}
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>CPS</Text>
          <View style={styles.cpsValueRow}>
            <Text style={styles.statValue}>{baseCps}</Text>
          </View>
        </View>

        {/* CPT Display */}
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>CPT</Text>
          <Text style={styles.statValue}>{baseCpt}</Text>
        </View>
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
});
