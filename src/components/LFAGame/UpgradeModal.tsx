/**
 * UpgradeModal - Modal for purchasing laser upgrades
 * Shows all 5 laser tiers with costs and owned counts
 */

import React, { useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import {
  useLFAGameStore,
  LASER_CONFIGS,
  LaserTier,
  selectLaserCost,
  selectCanAffordLaser,
} from '../../store/LFA/LFA3Store';

// Colors
const COLORS = {
  background: 'rgba(10, 10, 15, 0.95)',
  surface: 'rgba(30, 30, 40, 0.9)',
  border: 'rgba(255, 255, 255, 0.1)',
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  cyan: '#00FFFF',
  success: '#00BC7D',
};

interface LaserItemProps {
  tier: LaserTier;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const LaserItem: React.FC<LaserItemProps> = ({ tier }) => {
  const { t } = useTranslation();
  const config = LASER_CONFIGS[tier];
  const ownedCount = useLFAGameStore(state => state.ownedLasers[tier]);
  const cost = useLFAGameStore(selectLaserCost(tier));
  const canAfford = useLFAGameStore(selectCanAffordLaser(tier));
  const purchaseLaser = useLFAGameStore(state => state.purchaseLaser);

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });

    if (canAfford) {
      const success = purchaseLaser(tier);
      if (success) {
        ReactNativeHapticFeedback.trigger('notificationSuccess', {
          enableVibrateFallback: true,
          ignoreAndroidSystemSettings: false,
        });
      }
    } else {
      ReactNativeHapticFeedback.trigger('notificationWarning', {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
      });
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1_000_000) {
      return (num / 1_000_000).toFixed(1) + 'M';
    }
    if (num >= 1_000) {
      return (num / 1_000).toFixed(1) + 'K';
    }
    return Math.floor(num).toString();
  };

  return (
    <AnimatedPressable
      style={[
        styles.laserItem,
        !canAfford && styles.laserItemDisabled,
        animatedStyle,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {/* Laser color indicator */}
      <View style={[styles.laserColorBar, { backgroundColor: config.color }]} />

      {/* Laser info */}
      <View style={styles.laserInfo}>
        <Text style={styles.laserName}>{config.name}</Text>
        <Text style={styles.laserCps}>
          {t('lfa.upgrade.each', {
            value: config.value,
            type: config.type.toUpperCase(),
          })}
        </Text>
      </View>

      {/* Owned count */}
      <View style={styles.ownedContainer}>
        <Text style={styles.ownedLabel}>{t('lfa.upgrade.owned')}</Text>
        <Text style={styles.ownedCount}>{ownedCount}</Text>
      </View>

      {/* Buy button */}
      <View style={[styles.buyButton, canAfford && styles.buyButtonActive]}>
        <Text
          style={[
            styles.buyButtonText,
            canAfford && styles.buyButtonTextActive,
          ]}
        >
          {formatNumber(cost)}
        </Text>
      </View>
    </AnimatedPressable>
  );
};

const UpgradeModal: React.FC = () => {
  const { t } = useTranslation();
  const isOpen = useLFAGameStore(state => state.isUpgradeModalOpen);
  const setOpen = useLFAGameStore(state => state.setUpgradeModalOpen);
  const combo = useLFAGameStore(state => state.combo);
  const baseCps = useLFAGameStore(state => state.baseCps);
  const baseCpt = useLFAGameStore(state => state.baseCpt);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const formatNumber = (num: number): string => {
    if (num >= 1_000_000) {
      return (num / 1_000_000).toFixed(2) + 'M';
    }
    if (num >= 1_000) {
      return (num / 1_000).toFixed(2) + 'K';
    }
    return Math.floor(num).toString();
  };

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View
        style={styles.overlay}
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
      >
        <Pressable style={styles.overlayPressable} onPress={handleClose} />

        <Animated.View
          style={styles.modal}
          entering={SlideInDown.springify().damping(15)}
          exiting={SlideOutDown.springify().damping(15)}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{t('lfa.upgrade.title')}</Text>
              <Text style={styles.subtitle}>
                CPS: <Text style={styles.cpsValue}>{baseCps}</Text> | CPT:{' '}
                <Text style={styles.cptValue}>{baseCpt}</Text>
              </Text>
            </View>
            <View style={styles.balanceContainer}>
              <Text style={styles.balanceLabel}>COMBO</Text>
              <Text style={styles.balanceValue}>{formatNumber(combo)}</Text>
            </View>
          </View>

          {/* Laser list */}
          <ScrollView
            style={styles.laserList}
            contentContainerStyle={styles.laserListContent}
            showsVerticalScrollIndicator={false}
          >
            {([1, 2, 3, 4, 5] as LaserTier[]).map(tier => (
              <LaserItem key={tier} tier={tier} />
            ))}
          </ScrollView>

          {/* Close button */}
          <Pressable style={styles.closeButton} onPress={handleClose}>
            <Text style={styles.closeButtonText}>{t('lfa.upgrade.close')}</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default UpgradeModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  overlayPressable: {
    flex: 1,
  },
  modal: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    maxHeight: '70%',
    paddingTop: verticalScale(20),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: COLORS.cyan,
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.textMuted,
    marginTop: verticalScale(4),
  },
  cpsValue: {
    color: COLORS.success,
  },
  cptValue: {
    color: COLORS.cyan,
  },
  balanceContainer: {
    alignItems: 'flex-end',
  },
  balanceLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  balanceValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: COLORS.cyan,
  },
  laserList: {
    flex: 1,
  },
  laserListContent: {
    padding: horizontalScale(20),
    gap: verticalScale(10),
  },
  laserItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  laserItemDisabled: {
    opacity: 0.5,
  },
  laserColorBar: {
    width: horizontalScale(4),
    height: verticalScale(40),
    borderRadius: 2,
    marginRight: horizontalScale(12),
  },
  laserInfo: {
    flex: 1,
  },
  laserName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: COLORS.text,
  },
  laserCps: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: COLORS.textMuted,
    marginTop: verticalScale(2),
  },
  ownedContainer: {
    alignItems: 'center',
    marginRight: horizontalScale(16),
  },
  ownedLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(8),
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  ownedCount: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: COLORS.text,
  },
  buyButton: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: moderateScale(8),
    minWidth: horizontalScale(70),
    alignItems: 'center',
  },
  buyButtonActive: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.cyan,
  },
  buyButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    color: COLORS.textMuted,
  },
  buyButtonTextActive: {
    color: COLORS.cyan,
  },
  closeButton: {
    margin: horizontalScale(20),
    marginTop: 0,
    padding: verticalScale(14),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  closeButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: COLORS.text,
    letterSpacing: 2,
  },
});
