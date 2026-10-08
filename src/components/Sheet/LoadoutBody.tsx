/**
 * LoadoutBody - Sheet for managing LFA item loadout
 * Shows all user's LFA items with equip/unequip toggle
 */

import React, { useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';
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
import { SheetAPI } from '../../store/sheetStore';
import {
  useEquippedLFAItems,
  useEquipItem,
  useUnequipItem,
} from '../../hook/LFA/lfa.hook';
import { ILFAGameItem } from '../../services/inventory/inventory.types';

// Colors
const COLORS = {
  background: 'rgba(10, 10, 15, 0.95)',
  surface: 'rgba(30, 30, 40, 0.9)',
  border: 'rgba(255, 255, 255, 0.1)',
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  cyan: '#00FFFF',
  success: '#00FF41',
  danger: '#FF0033',
};

// Slot color mapping based on item metadata or itemCode
const getItemColor = (item: ILFAGameItem): string => {
  if (item.metadata?.color) return item.metadata.color;

  // Fallback colors based on itemCode
  const colorMap: Record<string, string> = {
    MOMENTUM_LENS: '#00FFFF',
    PRISM_REFRACTOR: '#9933FF',
    CRITICAL_OVERDRIVE: '#FF0033',
  };
  return colorMap[item.itemCode] || '#00FFFF';
};

interface LoadoutItemProps {
  item: ILFAGameItem;
  onEquip: (item: ILFAGameItem, slot: number) => void;
  onUnequip: (slot: number) => void;
  isLoading: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const LoadoutItem: React.FC<LoadoutItemProps> = React.memo(
  ({ item, onEquip, onUnequip, isLoading }) => {
    const { t } = useTranslation();
    const scale = useSharedValue(1);
    const isEquipped = item.equippedSlot !== null;
    const itemColor = getItemColor(item);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
    };

    const handlePressOut = () => {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });

      if (isLoading) return;

      ReactNativeHapticFeedback.trigger('impactLight', {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
      });

      if (isEquipped) {
        onUnequip(item.equippedSlot!);
      } else {
        // Find first available slot (0, 1, or 2)
        onEquip(item, 0); // Default to slot 0, will be changed if taken
      }
    };

    return (
      <AnimatedPressable
        style={[
          styles.itemCard,
          isEquipped && styles.itemCardActive,
          { borderColor: isEquipped ? itemColor : COLORS.border },
          animatedStyle,
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isLoading}
      >
        <View style={[styles.itemColorDot, { backgroundColor: itemColor }]} />
        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, isEquipped && { color: itemColor }]}>
            {item.name}
          </Text>
          <Text style={styles.itemDescription} numberOfLines={1}>
            {item.description || t('lfa.loadout.noDescription')}
          </Text>
        </View>
        <View
          style={[
            styles.itemStatus,
            isEquipped && { backgroundColor: itemColor + '30' },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={COLORS.cyan} />
          ) : (
            <Text
              style={[
                styles.itemStatusText,
                isEquipped && { color: itemColor },
              ]}
            >
              {isEquipped
                ? t('lfa.loadout.slotN', { n: item.equippedSlot! + 1 })
                : t('lfa.loadout.off')}
            </Text>
          )}
        </View>
      </AnimatedPressable>
    );
  },
);

type Props = { id: string };

export const LoadoutBody: React.FC<Props> = ({ id }) => {
  const { t } = useTranslation();
  const {
    data: itemsData,
    isLoading: isFetching,
  } = useEquippedLFAItems();
  const equipMutation = useEquipItem();
  const unequipMutation = useUnequipItem();

  const items = useMemo(() => itemsData?.data || [], [itemsData]);

  // Find first available slot
  const findAvailableSlot = useCallback((): number => {
    const usedSlots = new Set(
      items.filter(i => i.equippedSlot !== null).map(i => i.equippedSlot),
    );
    for (let slot = 0; slot < 3; slot++) {
      if (!usedSlots.has(slot)) return slot;
    }
    return 0; // Fallback to slot 0 if all are taken (will replace)
  }, [items]);

  const handleEquip = useCallback(
    (item: ILFAGameItem, _slot: number) => {
      const slot = findAvailableSlot();
      equipMutation.mutate(
        { userItemId: item.id, slot },
        {
          onSuccess: () => {
            ReactNativeHapticFeedback.trigger('notificationSuccess', {
              enableVibrateFallback: true,
              ignoreAndroidSystemSettings: false,
            });
          },
        },
      );
    },
    [equipMutation, findAvailableSlot],
  );

  const handleUnequip = useCallback(
    (slot: number) => {
      unequipMutation.mutate(slot, {
        onSuccess: () => {
          ReactNativeHapticFeedback.trigger('impactMedium', {
            enableVibrateFallback: true,
            ignoreAndroidSystemSettings: false,
          });
        },
      });
    },
    [unequipMutation],
  );

  const handleClose = useCallback(() => {
    SheetAPI.close(id);
  }, [id]);

  const isLoading = equipMutation.isPending || unequipMutation.isPending;

  // Separate equipped and unequipped items
  const { equippedItems, unequippedItems } = useMemo(() => {
    const equipped = items.filter(i => i.equippedSlot !== null);
    const unequipped = items.filter(i => i.equippedSlot === null);
    // Sort equipped by slot
    equipped.sort((a, b) => (a.equippedSlot ?? 0) - (b.equippedSlot ?? 0));
    return { equippedItems: equipped, unequippedItems: unequipped };
  }, [items]);

  return (
    <BottomSheetScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>LOADOUT</Text>
          <Text style={styles.subtitle}>
            {t('lfa.loadout.equippedCount', { count: equippedItems.length })}
          </Text>
        </View>
      </View>

      {/* Loading state */}
      {isFetching && items.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.cyan} />
          <Text style={styles.loadingText}>{t('lfa.loadout.loadingItems')}</Text>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('lfa.loadout.noItems')}</Text>
          <Text style={styles.emptySubtext}>
            {t('lfa.loadout.noItemsHint')}
          </Text>
        </View>
      ) : (
        <>
          {/* Equipped Items */}
          {equippedItems.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('lfa.loadout.equipped')}</Text>
              <View style={styles.itemsList}>
                {equippedItems.map(item => (
                  <LoadoutItem
                    key={item.id}
                    item={item}
                    onEquip={handleEquip}
                    onUnequip={handleUnequip}
                    isLoading={isLoading}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Available Items */}
          {unequippedItems.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('lfa.loadout.available')}</Text>
              <View style={styles.itemsList}>
                {unequippedItems.map(item => (
                  <LoadoutItem
                    key={item.id}
                    item={item}
                    onEquip={handleEquip}
                    onUnequip={handleUnequip}
                    isLoading={isLoading}
                  />
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* Close button */}
      <Pressable style={styles.closeButton} onPress={handleClose}>
        <Text style={styles.closeButtonText}>{t('lfa.loadout.close')}</Text>
      </Pressable>
    </BottomSheetScrollView>
  );
};

// Helper function to open the loadout sheet
export const openLoadoutSheet = () => {
  SheetAPI.open(
    'custom',
    {
      render: (id: string) => <LoadoutBody id={id} />,
    },
    {
      allowBackdropClose: true,
      snapPoints: ['70%'],
      wrapWithBase: false,
    },
  );
};

export default LoadoutBody;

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
  section: {
    marginBottom: verticalScale(20),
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
    minWidth: horizontalScale(60),
    alignItems: 'center',
  },
  itemStatusText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    color: COLORS.textMuted,
  },
  closeButton: {
    marginTop: verticalScale(10),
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
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(40),
  },
  loadingText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.textMuted,
    marginTop: verticalScale(12),
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(40),
  },
  emptyText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: COLORS.text,
  },
  emptySubtext: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.textMuted,
    marginTop: verticalScale(8),
    textAlign: 'center',
  },
});
