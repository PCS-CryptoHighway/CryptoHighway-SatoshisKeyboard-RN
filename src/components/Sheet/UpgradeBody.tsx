/**
 * UpgradeBody - Sheet body for purchasing laser upgrades
 * Shows CPS or CPT lasers based on filter selection
 */

import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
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
import { SheetAPI } from '../../store/sheetStore';

// Colors
const COLORS = {
  background: 'rgba(10, 10, 15, 0.95)',
  surface: 'rgba(30, 30, 40, 0.9)',
  border: 'rgba(255, 255, 255, 0.1)',
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  cyan: '#00FFFF',
  success: '#00FF41',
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

type Props = { id: string };

// Format number helper - shared
const formatNumber = (num: number): string => {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(2) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(2) + 'K';
  }
  return Math.floor(num).toString();
};

// Isolated combo display - only this re-renders when combo changes
const ComboDisplay: React.FC = React.memo(() => {
  const combo = useLFAGameStore(state => state.combo);
  return <Text style={styles.balanceValue}>{formatNumber(combo)}</Text>;
});

// Isolated stats display - only re-renders when cps/cpt change
const StatsDisplay: React.FC = React.memo(() => {
  const baseCps = useLFAGameStore(state => state.baseCps);
  const baseCpt = useLFAGameStore(state => state.baseCpt);

  return (
    <Text style={styles.subtitle}>
      CPS: <Text style={styles.cpsValue}>{baseCps}</Text> | CPT:{' '}
      <Text style={styles.cptValue}>{baseCpt}</Text>
    </Text>
  );
});

type FilterType = 'cps' | 'cpt';

export const UpgradeBody: React.FC<Props> = ({ id }) => {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<FilterType>('cps');

  const handleClose = useCallback(() => {
    SheetAPI.close(id);
  }, [id]);

  // CPS Lasers: tiers 1-5
  const cpsLasers: LaserTier[] = [1, 2, 3, 4, 5];
  // CPT Lasers: tiers 6-10
  const cptLasers: LaserTier[] = [6, 7, 8, 9, 10];

  const currentLasers = activeFilter === 'cps' ? cpsLasers : cptLasers;

  return (
    <BottomSheetScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('lfa.upgrade.title')}</Text>
          <StatsDisplay />
        </View>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>COMBO</Text>
          <ComboDisplay />
        </View>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <Pressable
          style={[
            styles.filterTab,
            activeFilter === 'cps' && styles.filterTabActive,
          ]}
          onPress={() => setActiveFilter('cps')}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'cps' && styles.filterTabTextActive,
            ]}
          >
            ⚡ CPS
          </Text>
          <Text style={styles.filterTabSubtext}>
            {t('lfa.upgrade.autoPerSecond')}
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.filterTab,
            activeFilter === 'cpt' && styles.filterTabActiveCpt,
          ]}
          onPress={() => setActiveFilter('cpt')}
        >
          <Text
            style={[
              styles.filterTabText,
              activeFilter === 'cpt' && styles.filterTabTextActiveCpt,
            ]}
          >
            👆 CPT
          </Text>
          <Text style={styles.filterTabSubtext}>
            {t('lfa.upgrade.perTap')}
          </Text>
        </Pressable>
      </View>

      {/* Laser list - shows based on active filter */}
      <View style={styles.laserList}>
        {currentLasers.map(tier => (
          <LaserItem key={tier} tier={tier} />
        ))}
      </View>

      {/* Close button */}
      <Pressable style={styles.closeButton} onPress={handleClose}>
        <Text style={styles.closeButtonText}>{t('lfa.upgrade.close')}</Text>
      </Pressable>
    </BottomSheetScrollView>
  );
};

// Helper function to open the upgrade sheet
export const openUpgradeSheet = () => {
  SheetAPI.open(
    'custom',
    {
      render: (id: string) => <UpgradeBody id={id} />,
    },
    {
      allowBackdropClose: true,
      snapPoints: ['85%'],
      wrapWithBase: false,
    },
  );
};

export default UpgradeBody;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(40),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: verticalScale(16),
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
    marginTop: verticalScale(20),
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
  sectionContainer: {
    marginBottom: verticalScale(20),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: COLORS.success,
    letterSpacing: 1,
    marginBottom: verticalScale(12),
  },
  sectionTitleCpt: {
    color: COLORS.cyan,
  },
  sectionSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: COLORS.textMuted,
    letterSpacing: 0,
  },
  filterBar: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    marginBottom: verticalScale(16),
  },
  filterTab: {
    flex: 1,
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: 'rgba(0, 255, 65, 0.15)',
    borderColor: COLORS.success,
  },
  filterTabActiveCpt: {
    backgroundColor: 'rgba(0, 255, 255, 0.15)',
    borderColor: COLORS.cyan,
  },
  filterTabText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: COLORS.textMuted,
  },
  filterTabTextActive: {
    color: COLORS.success,
  },
  filterTabTextActiveCpt: {
    color: COLORS.cyan,
  },
  filterTabSubtext: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.textMuted,
    marginTop: verticalScale(2),
  },
});
