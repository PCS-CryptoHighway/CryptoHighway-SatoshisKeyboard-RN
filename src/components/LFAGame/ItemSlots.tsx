/**
 * ItemSlots - 3 item slot placeholders for LFA game
 * Shows equipped items with colored backgrounds and labels
 */

import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import {
  useLFAGameStore,
  LFAItem,
  ITEM_COLORS,
} from '../../store/LFA/LFA3Store';
import { openLoadoutSheet } from '../Sheet/LoadoutBody';

// Get visual properties for an item
const getItemVisuals = (
  item: LFAItem | null,
): { bg: string; border: string; label: string } => {
  if (!item || !item.isActive) {
    return {
      bg: 'rgba(255, 255, 255, 0.05)',
      border: 'rgba(255, 255, 255, 0.2)',
      label: '+',
    };
  }

  const color = item.color || ITEM_COLORS[item.itemCode] || '#00FFFF';
  const label = item.name ? item.name.charAt(0).toUpperCase() : '?';

  return {
    bg: color + '26', // ~15% opacity
    border: color,
    label,
  };
};

interface ItemSlotProps {
  item: LFAItem | null;
  index: number;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ItemSlot: React.FC<ItemSlotProps> = ({ item, index: _index, onPress }) => {
  const scale = useSharedValue(1);
  const visuals = getItemVisuals(item);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    onPress?.();
  };

  return (
    <AnimatedPressable
      style={[
        styles.slot,
        {
          backgroundColor: visuals.bg,
          borderColor: visuals.border,
          opacity: item?.isActive ? 1 : 0.5,
        },
        animatedStyle,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Text style={[styles.slotLabel, { color: visuals.border }]}>
        {visuals.label}
      </Text>
      {item && item.isActive && (
        <Text style={styles.slotName} numberOfLines={1}>
          {item.name.split(' ')[0]}
        </Text>
      )}
    </AnimatedPressable>
  );
};

interface ItemSlotsProps {
  onItemPress?: (index: number) => void;
}

const ItemSlots: React.FC<ItemSlotsProps> = ({ onItemPress: _onItemPress }) => {
  const equippedItems = useLFAGameStore(state => state.equippedItems);

  // Map items to slots based on equippedSlot field
  const slots = useMemo(() => {
    const slotArray: (LFAItem | null)[] = [null, null, null];

    equippedItems.forEach(item => {
      if (
        item.equippedSlot !== null &&
        item.equippedSlot >= 0 &&
        item.equippedSlot < 3
      ) {
        slotArray[item.equippedSlot] = item;
      }
    });

    return slotArray;
  }, [equippedItems]);

  const handleSlotPress = () => {
    // Open the loadout sheet to manage items
    openLoadoutSheet();
  };

  return (
    <View style={styles.container}>
      {slots.map((item, index) => (
        <ItemSlot
          key={index}
          item={item}
          index={index}
          onPress={handleSlotPress}
        />
      ))}
    </View>
  );
};

export default ItemSlots;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: horizontalScale(12),
  },
  slot: {
    width: horizontalScale(65),
    height: horizontalScale(65),
    borderRadius: moderateScale(12),
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
    letterSpacing: 0,
  },
  slotName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(8),
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: verticalScale(2),
    textAlign: 'center',
  },
});
