/**
 * ControlDeck - Bottom control panel for LFA game
 * Contains: Item slots row + Action buttons (Upgrade / Overload)
 */

import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import ItemSlots from './ItemSlots';
import OverloadButton from './OverloadButton';
import { openUpgradeSheet } from '../Sheet/UpgradeBody';

// Colors
const COLORS = {
  cyan: '#00FFFF',
  cyanDark: 'rgba(0, 255, 255, 0.15)',
  surface: 'rgba(255, 255, 255, 0.05)',
  border: 'rgba(255, 255, 255, 0.1)',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ControlDeckProps {
  onUpgradePress?: () => void;
  onOverloadComplete?: () => void;
}

const ControlDeck: React.FC<ControlDeckProps> = ({
  onUpgradePress,
  onOverloadComplete,
}) => {
  const { t } = useTranslation();
  // Upgrade button animation
  const upgradeScale = useSharedValue(1);

  const upgradeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: upgradeScale.value }],
  }));

  const handleUpgradePressIn = () => {
    upgradeScale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handleUpgradePressOut = () => {
    upgradeScale.value = withSpring(1, { damping: 15, stiffness: 300 });
    openUpgradeSheet();
    onUpgradePress?.();
  };

  return (
    <View style={styles.container}>
      <View style={styles.itemsRow}>
        <Text style={styles.sectionLabel}>{t('lfa.loadout.title')}</Text>
        <ItemSlots />
      </View>

      <View style={styles.divider} />

      <View style={styles.actionsRow}>
        <AnimatedPressable
          style={[styles.upgradeButton, upgradeAnimatedStyle]}
          onPressIn={handleUpgradePressIn}
          onPressOut={handleUpgradePressOut}
        >
          <Text style={styles.upgradeIcon}>🔧</Text>
          <View style={styles.upgradeTextContainer}>
            <Text style={styles.upgradeLabel}>{t('lfa.deck.upgrade')}</Text>
            <Text style={styles.upgradeSubLabel}>LASERS</Text>
          </View>
        </AnimatedPressable>
        <OverloadButton onOverloadComplete={onOverloadComplete} />
      </View>
    </View>
  );
};

export default ControlDeck;

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
  itemsRow: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  sectionLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    color: 'rgba(255, 255, 255, 0.4)',
    letterSpacing: 2,
    marginBottom: verticalScale(10),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: verticalScale(12),
  },
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(12),
  },
  upgradeButton: {
    flex: 1,
    height: verticalScale(50),
    backgroundColor: COLORS.cyanDark,
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: COLORS.cyan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeIcon: {
    fontSize: moderateScale(18),
    marginRight: horizontalScale(8),
  },
  upgradeTextContainer: {
    alignItems: 'flex-start',
  },
  upgradeLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    color: COLORS.cyan,
    letterSpacing: 1,
    // ikiz bayt «Upgrade» / «Yükselt» (KARAR 122 c B-3); ekranda büyük harf
    textTransform: 'uppercase',
  },
  upgradeSubLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(9),
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: 0.5,
  },
});
