import React, { useEffect, useState, memo, useCallback } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { LFA_ITEMS } from '../../constants/items';
import { horizontalScale, verticalScale } from '../../utils/metrics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

let slashIdCounter = 0;

type SlashData = {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
};

const SlashLine = memo(
  ({ data, onRemove }: { data: SlashData; onRemove: (id: number) => void }) => {
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.5);

    useEffect(() => {
      // Very fast appear, then fade out
      opacity.value = withSequence(
        withTiming(1, { duration: 40, easing: Easing.out(Easing.ease) }),
        withTiming(
          0,
          { duration: 260, easing: Easing.in(Easing.ease) },
          finished => {
            if (finished) {
              runOnJS(onRemove)(data.id);
            }
          },
        ),
      );
      // Slight expansion as if cutting through
      scale.value = withTiming(1.6, {
        duration: 300,
        easing: Easing.out(Easing.ease),
      });
    }, [opacity, scale, data.id, onRemove]);

    const animatedStyle = useAnimatedStyle(() => {
      return {
        opacity: opacity.value,
        transform: [
          { translateX: data.x },
          { translateY: data.y },
          { rotate: `${data.rotation}deg` },
          { scale: scale.value },
        ],
      };
    });

    const isDark = data.color === '#000000';

    return (
      <Animated.View
        style={[
          styles.slash,
          {
            backgroundColor: isDark ? '#FFFFFF' : data.color,
            shadowColor: isDark ? '#000000' : data.color,
            shadowOpacity: isDark ? 1 : 0.8,
            shadowRadius: isDark ? 15 : 12,
            borderWidth: isDark ? 2 : 0,
            borderColor: isDark ? '#000000' : 'transparent',
            height: isDark ? verticalScale(4) : verticalScale(3), // slightly thicker to show the black border
          },
          animatedStyle,
        ]}
      />
    );
  },
);

export const SlashFXContainer = () => {
  const clickCount = useLFAStore(state => state.clickCount);
  const equippedItems = useLFAStore(state => state.equippedItems);

  const [slashes, setSlashes] = useState<SlashData[]>([]);

  // Get available colors from equipped items
  const colors = Object.keys(equippedItems)
    .map(code => {
      const def = LFA_ITEMS.find(item => item.itemCode === code);
      return def?.themeColor;
    })
    .filter(Boolean) as string[];

  useEffect(() => {
    if (clickCount === 0) return;

    // Default to Cyan if no items equipped
    const color =
      colors.length > 0
        ? colors[Math.floor(Math.random() * colors.length)]
        : '#00E5FF';

    const slashWidth = horizontalScale(160);
    const basePathX = SCREEN_WIDTH / 2 - slashWidth / 2;
    // We position it slightly above center so it doesn't overlap the dock largely
    const basePathY = SCREEN_HEIGHT / 2 - verticalScale(60);

    const x = basePathX + (Math.random() * 140 - 70);
    const y = basePathY + (Math.random() * 200 - 100);

    // Diagonal angle roughly between -65 and -25 degrees (looks like /)
    const rotation = -45 + (Math.random() * 40 - 20);

    const newSlash: SlashData = {
      id: slashIdCounter++,
      x,
      y,
      rotation,
      color,
    };

    // Keep memory clean, slice to max 12 simultaneous slashes
    setSlashes(prev => [...prev.slice(-11), newSlash]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clickCount]);

  const handleRemove = useCallback((id: number) => {
    setSlashes(prev => prev.filter(s => s.id !== id));
  }, []);

  if (slashes.length === 0) return null;

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]} pointerEvents="none">
      {slashes.map(s => (
        <SlashLine key={s.id} data={s} onRemove={handleRemove} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  slash: {
    position: 'absolute',
    width: horizontalScale(160),
    height: verticalScale(3),
    borderRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
    top: 0,
    left: 0,
    elevation: 5,
  },
});
