/**
 * ItemSlots - LFA Laser ekranının 3 yuvası.
 * RN Blok 338 (KARAR 106): yuvalar Server'ın LFA yuvalarıdır — `useEquippedLFAItems` (dokununca açılan
 * LOADOUT sheet'iyle aynı kaynak; LFA Classic de aynı yuvaları okur). Ad Server `name` (`esyaAdi`,
 * KARAR 105), renk `LoadoutBody` › `getItemColor` (tek kaynak). Boş yuva "+".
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
import { useEquippedLFAItems } from '../../hook/LFA/lfa.hook';
import { ILFAGameItem } from '../../services/inventory/inventory.types';
import { esyaAdi } from '../../sk/lfa/rozetPasif';
import { getItemColor, openLoadoutSheet } from '../Sheet/LoadoutBody';

const YUVA_SAYISI = 3;

// Get visual properties for a slot
const getItemVisuals = (
  item: ILFAGameItem | null,
): { bg: string; border: string } => {
  if (!item) {
    return {
      bg: 'rgba(255, 255, 255, 0.05)',
      border: 'rgba(255, 255, 255, 0.2)',
    };
  }

  const color = getItemColor(item);

  return {
    bg: color + '26', // ~15% opacity
    border: color,
  };
};

interface ItemSlotProps {
  item: ILFAGameItem | null;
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
          opacity: item ? 1 : 0.5,
        },
        animatedStyle,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {item ? (
        <>
          <View style={[styles.slotDot, { backgroundColor: visuals.border }]} />
          <Text style={styles.slotName} numberOfLines={2}>
            {esyaAdi(item.itemCode, item.name)}
          </Text>
        </>
      ) : (
        <Text style={[styles.slotLabel, { color: visuals.border }]}>+</Text>
      )}
    </AnimatedPressable>
  );
};

interface ItemSlotsProps {
  onItemPress?: (index: number) => void;
}

const ItemSlots: React.FC<ItemSlotsProps> = ({ onItemPress: _onItemPress }) => {
  const { data } = useEquippedLFAItems();

  // Map server items to slots based on equippedSlot (0–2)
  const slots = useMemo(() => {
    const slotArray: (ILFAGameItem | null)[] = Array(YUVA_SAYISI).fill(null);

    (data?.data ?? []).forEach(item => {
      if (
        item.equippedSlot !== null &&
        item.equippedSlot >= 0 &&
        item.equippedSlot < YUVA_SAYISI
      ) {
        slotArray[item.equippedSlot] = item;
      }
    });

    return slotArray;
  }, [data]);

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
  slotDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
  },
  slotName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(8),
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: verticalScale(4),
    paddingHorizontal: horizontalScale(4),
    textAlign: 'center',
  },
});
