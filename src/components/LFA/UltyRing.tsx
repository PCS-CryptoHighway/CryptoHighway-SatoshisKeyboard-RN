import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { moderateScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { useAzHareket } from '../../hook/useAzHareket';

type UltyRingProps = {
  progress: number; // 0 to 100
  isCharged: boolean;
  size?: number;
};

const UltyRing: React.FC<UltyRingProps> = ({
  progress,
  isCharged,
  size = moderateScale(60),
}) => {
  const strokeWidth = 3;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Glow pulse
  const az = useAzHareket();
  const glowScale = useSharedValue(1);

  useEffect(() => {
    if (isCharged && !az) {
      glowScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 750, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 750, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      glowScale.value = 1;
    }
  }, [az, isCharged, glowScale]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  const chargedColors = [COLORS.lfaAmber, COLORS.lfaGold];
  const chargingColors = ['#7C3AED', '#3B82F6'];
  const colors = isCharged ? chargedColors : chargingColors;

  return (
    <Animated.View style={[styles.container, { width: size, height: size }, glowStyle]}>
      {/* Outer Glow */}
      <View
        style={[
          styles.outerGlow,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: isCharged
              ? 'rgba(251, 191, 36, 0.15)'
              : 'rgba(139, 92, 246, 0.1)',
            shadowColor: isCharged ? COLORS.lfaAmber : '#7C3AED',
            shadowOpacity: isCharged ? 0.4 : 0.2,
            shadowRadius: isCharged ? 15 : 8,
          },
        ]}
      />

      {/* Main Sphere */}
      <View
        style={[
          styles.sphere,
          {
            width: size - 8,
            height: size - 8,
            borderRadius: (size - 8) / 2,
            backgroundColor: isCharged ? '#78350F' : '#1E1B4B',
            shadowColor: isCharged ? COLORS.lfaGold : '#7C3AED',
            shadowOpacity: 0.6,
            shadowRadius: 10,
          },
        ]}
      />

      {/* SVG Progress Ring */}
      <Svg width={size} height={size} style={styles.svgOverlay}>
        <Defs>
          <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors[0]} stopOpacity="1" />
            <Stop offset="1" stopColor={colors[1]} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        {/* Background ring */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress ring */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#ringGrad)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
    </Animated.View>
  );
};

export default UltyRing;

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerGlow: {
    position: 'absolute',
    elevation: 5,
  },
  sphere: {
    position: 'absolute',
    elevation: 8,
  },
  svgOverlay: {
    position: 'absolute',
  },
});
