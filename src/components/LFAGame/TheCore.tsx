/**
 * TheCore - Central clickable button for LFA game
 *
 * OPTIMIZED: Writes to SharedValue instead of Zustand state for combo
 * This prevents re-renders on tap
 */

import React, { useCallback } from 'react';
import {
  StyleSheet,
  Pressable,
  View,
  GestureResponderEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { moderateScale } from '../../utils/metrics';
import { useLFAGameStore } from '../../store/LFA/LFA3Store';
import { useLFAAnimatedValues } from '../../contexts/LFAAnimatedContext';

const CORE_SIZE = moderateScale(140);
const CORE_BORDER_WIDTH = 3;

const COLORS = {
  coreOuter: '#00FFFF',
  coreInnerStart: '#0a1a2a',
  coreInnerEnd: '#0d2535',
  glowCyan: 'rgba(0, 255, 255, 0.3)',
  glowCyanStrong: 'rgba(0, 255, 255, 0.6)',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TheCoreProps {
  onPress?: (position: { x: number; y: number }) => void;
}

const TheCore: React.FC<TheCoreProps> = ({ onPress }) => {
  // Get tap action from store (for momentum/floating text handling)
  const tap = useLFAGameStore(state => state.tap);
  const baseCpt = useLFAGameStore(state => state.baseCpt);

  // Get SharedValue for direct combo update
  const { addCombo } = useLFAAnimatedValues();

  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.3);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
    glowOpacity.value = withTiming(0.6, { duration: 100 });
  }, [scale, glowOpacity]);

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      scale.value = withSequence(
        withSpring(1.05, { damping: 10, stiffness: 400 }),
        withSpring(1, { damping: 15, stiffness: 300 }),
      );
      glowOpacity.value = withTiming(0.3, { duration: 200 });

      ReactNativeHapticFeedback.trigger('impactLight', {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
      });

      const { pageX, pageY } = event.nativeEvent;
      const position = { x: pageX, y: pageY };

      // Update SharedValue directly (no re-render)
      addCombo(baseCpt);

      // Update store for momentum/floating text (minimal state update)
      tap(position);

      onPress?.(position);
    },
    [scale, glowOpacity, addCombo, baseCpt, tap, onPress],
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.glowOuter, glowAnimatedStyle]} />
      <Animated.View style={[styles.glowMiddle, glowAnimatedStyle]} />

      <AnimatedPressable
        style={[styles.core, animatedStyle]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <LinearGradient
          colors={[COLORS.coreInnerStart, COLORS.coreInnerEnd]}
          style={styles.coreInner}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        >
          <View style={styles.innerRing} />
          <View style={styles.centerDot} />
        </LinearGradient>
      </AnimatedPressable>
    </View>
  );
};

export default TheCore;

const styles = StyleSheet.create({
  container: {
    width: CORE_SIZE + 40,
    height: CORE_SIZE + 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    width: CORE_SIZE + 40,
    height: CORE_SIZE + 40,
    borderRadius: (CORE_SIZE + 40) / 2,
    backgroundColor: COLORS.glowCyan,
  },
  glowMiddle: {
    position: 'absolute',
    width: CORE_SIZE + 20,
    height: CORE_SIZE + 20,
    borderRadius: (CORE_SIZE + 20) / 2,
    backgroundColor: COLORS.glowCyanStrong,
  },
  core: {
    width: CORE_SIZE,
    height: CORE_SIZE,
    borderRadius: CORE_SIZE / 2,
    borderWidth: CORE_BORDER_WIDTH,
    borderColor: COLORS.coreOuter,
    overflow: 'hidden',
    shadowColor: COLORS.coreOuter,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 15,
  },
  coreInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    width: CORE_SIZE * 0.6,
    height: CORE_SIZE * 0.6,
    borderRadius: (CORE_SIZE * 0.6) / 2,
    borderWidth: 2,
    borderColor: 'rgba(0, 255, 255, 0.4)',
  },
  centerDot: {
    position: 'absolute',
    width: CORE_SIZE * 0.15,
    height: CORE_SIZE * 0.15,
    borderRadius: (CORE_SIZE * 0.15) / 2,
    backgroundColor: COLORS.coreOuter,
    shadowColor: COLORS.coreOuter,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 10,
  },
});
