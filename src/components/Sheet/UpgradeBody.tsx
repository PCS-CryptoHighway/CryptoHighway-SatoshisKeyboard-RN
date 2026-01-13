/**
 * UpgradeBody - Sheet body for purchasing laser upgrades
 * Shows all 5 laser tiers with costs and owned counts
 */

import React, { useCallback } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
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
  LFAItem,
} from '../../store/LFA/LFAStore';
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
          +{config.value} {config.type.toUpperCase()} each
        </Text>
      </View>

      {/* Owned count */}
      <View style={styles.ownedContainer}>
        <Text style={styles.ownedLabel}>OWNED</Text>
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

// Individual item card - isolated re-renders
interface ItemCardProps {
  item: LFAItem;
  onToggle: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = React.memo(({ item, onToggle }) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    onToggle(item.id);
    ReactNativeHapticFeedback.trigger('impactLight', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
  };

  return (
    <AnimatedPressable
      style={[
        styles.itemCard,
        item.isActive && styles.itemCardActive,
        { borderColor: item.isActive ? item.color : COLORS.border },
        animatedStyle,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={[styles.itemColorDot, { backgroundColor: item.color }]} />
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, item.isActive && { color: item.color }]}>
          {item.name}
        </Text>
        <Text style={styles.itemDescription}>{item.description}</Text>
      </View>
      <View
        style={[
          styles.itemStatus,
          item.isActive && { backgroundColor: item.color + '30' },
        ]}
      >
        <Text
          style={[
            styles.itemStatusText,
            item.isActive && { color: item.color },
          ]}
        >
          {item.isActive ? 'ON' : 'OFF'}
        </Text>
      </View>
    </AnimatedPressable>
  );
});

// Isolated items section - only re-renders when equippedItems change
const ItemsSection: React.FC = React.memo(() => {
  const equippedItems = useLFAGameStore(state => state.equippedItems);
  const setItems = useLFAGameStore(state => state.setItems);

  const handleToggleItem = useCallback(
    (id: string) => {
      const updatedItems = equippedItems.map(item =>
        item.id === id ? { ...item, isActive: !item.isActive } : item,
      );
      setItems(updatedItems);
    },
    [equippedItems, setItems],
  );

  return (
    <View style={styles.itemsSection}>
      <Text style={styles.sectionTitle}>ITEMS</Text>
      <View style={styles.itemsList}>
        {equippedItems.map(item => (
          <ItemCard key={item.id} item={item} onToggle={handleToggleItem} />
        ))}
      </View>
    </View>
  );
});

export const UpgradeBody: React.FC<Props> = ({ id }) => {
  const handleClose = useCallback(() => {
    SheetAPI.close(id);
  }, [id]);

  return (
    <BottomSheetScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>LASER UPGRADES</Text>
          <StatsDisplay />
        </View>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>COMBO</Text>
          <ComboDisplay />
        </View>
      </View>

      {/* Laser list */}
      <View style={styles.laserList}>
        {([1, 2, 3, 4, 5] as LaserTier[]).map(tier => (
          <LaserItem key={tier} tier={tier} />
        ))}
      </View>

      {/* Items section */}
      <ItemsSection />

      {/* Close button */}
      <Pressable style={styles.closeButton} onPress={handleClose}>
        <Text style={styles.closeButtonText}>CLOSE</Text>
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
  // Item styles
  itemsSection: {
    marginTop: verticalScale(20),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    color: COLORS.textMuted,
    letterSpacing: 2,
    marginBottom: verticalScale(10),
  },
  itemsList: {
    gap: verticalScale(8),
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemCardActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  itemColorDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginRight: horizontalScale(12),
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: COLORS.text,
  },
  itemDescription: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.textMuted,
    marginTop: verticalScale(2),
  },
  itemStatus: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: moderateScale(6),
  },
  itemStatusText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    color: COLORS.textMuted,
  },
});
