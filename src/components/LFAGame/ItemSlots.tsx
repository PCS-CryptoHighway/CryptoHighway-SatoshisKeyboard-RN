/**
 * ItemSlots - 3 item slot placeholders for LFA game
 * Shows equipped items with colored backgrounds and labels
 */

import React from 'react';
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
import { useLFAGameStore, LFAItem } from '../../store/LFA/LFAStore';

// Item type to color mapping
const ITEM_COLORS: Record<
  string,
  { bg: string; border: string; label: string }
> = {
  momentum_lens: {
    bg: 'rgba(0, 255, 255, 0.15)',
    border: '#00FFFF',
    label: 'M',
  },
  prism_refractor: {
    bg: 'rgba(153, 51, 255, 0.15)',
    border: '#9933FF',
    label: 'P',
  },
  critical_overdrive: {
    bg: 'rgba(255, 0, 51, 0.15)',
    border: '#FF0033',
    label: 'C',
  },
  empty: {
    bg: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.2)',
    label: '+',
  },
};

interface ItemSlotProps {
  item: LFAItem | null;
  index: number;
  onPress?: (index: number) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ItemSlot: React.FC<ItemSlotProps> = ({ item, index, onPress }) => {
  const scale = useSharedValue(1);

  const colors = item?.isActive ? ITEM_COLORS[item.type] : ITEM_COLORS.empty;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    onPress?.(index);
  };

  return (
    <AnimatedPressable
      style={[
        styles.slot,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          opacity: item?.isActive ? 1 : 0.5,
        },
        animatedStyle,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Text style={[styles.slotLabel, { color: colors.border }]}>
        {colors.label}
      </Text>
      {item && (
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

const ItemSlots: React.FC<ItemSlotsProps> = ({ onItemPress }) => {
  const equippedItems = useLFAGameStore(state => state.equippedItems);

  // Ensure we always have 3 slots (fill with null for empty)
  const slots: (LFAItem | null)[] = [
    equippedItems[0] || null,
    equippedItems[1] || null,
    equippedItems[2] || null,
  ];

  return (
    <View style={styles.container}>
      {slots.map((item, index) => (
        <ItemSlot key={index} item={item} index={index} onPress={onItemPress} />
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
