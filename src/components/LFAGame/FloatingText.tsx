/**
 * FloatingText - Animated "+1" numbers that float up when clicking
 * Uses object pooling for performance optimization
 */

import React, { useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { moderateScale } from '../../utils/metrics';
import { useLFAGameStore } from '../../store/LFA/LFA3Store';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Colors for different values
const VALUE_COLORS = {
  normal: '#00FFFF',
  critical: '#FF0033',
};

interface FloatingTextItemProps {
  id: string;
  value: number;
  x: number;
  y: number;
  type: 'manual' | 'auto' | 'crit';
  onComplete: (id: string) => void;
}

const FloatingTextItem: React.FC<FloatingTextItemProps> = ({
  id,
  value,
  x,
  y,
  type,
  onComplete,
}) => {
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);
  const isCritical = type === 'crit';
  const scale = useSharedValue(isCritical ? 1.5 : 1);

  const displayText = isCritical ? `CRIT! +${value}` : `+${value}`;
  const color = isCritical ? VALUE_COLORS.critical : VALUE_COLORS.normal;

  useEffect(() => {
    // Animate up and fade out
    translateY.value = withTiming(-100, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });

    opacity.value = withDelay(
      400,
      withTiming(0, { duration: 400 }, finished => {
        if (finished) {
          runOnJS(onComplete)(id);
        }
      }),
    );

    if (isCritical) {
      scale.value = withTiming(2, { duration: 200 }, () => {
        scale.value = withTiming(1.5, { duration: 600 });
      });
    }
  }, [id, isCritical, opacity, translateY, scale, onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.floatingText,
        { left: x - 25, top: y - 20 },
        animatedStyle,
      ]}
    >
      <Text
        style={[
          styles.floatingTextValue,
          {
            color,
            textShadowColor: color,
            fontSize: isCritical ? moderateScale(28) : moderateScale(20),
          },
        ]}
      >
        {displayText}
      </Text>
    </Animated.View>
  );
};

const FloatingText: React.FC = () => {
  const floatingTexts = useLFAGameStore(state => state.floatingTexts);
  const removeFloatingText = useLFAGameStore(state => state.removeFloatingText);

  const handleComplete = useCallback(
    (id: string) => {
      removeFloatingText(id);
    },
    [removeFloatingText],
  );

  return (
    <View style={styles.container} pointerEvents="none">
      {floatingTexts.map(ft => (
        <FloatingTextItem
          key={ft.id}
          id={ft.id}
          value={ft.value}
          x={ft.x}
          y={ft.y}
          type={ft.type}
          onComplete={handleComplete}
        />
      ))}
    </View>
  );
};

export default FloatingText;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  floatingText: {
    position: 'absolute',
    width: 50,
    alignItems: 'center',
  },
  floatingTextValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
});
