import React, { useEffect } from 'react';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Path,
  Circle,
  Rect,
} from 'react-native-svg';
import {
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useAzHareket } from '../../../hook/useAzHareket';

// Premium Crown SVG Icon
export const CrownIcon = ({
  size = 48,
  animated = false,
}: {
  size?: number;
  animated?: boolean;
}) => {
  const az = useAzHareket();
  const glowOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (animated && !az) {
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.5, {
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        -1,
        true,
      );
    }
  }, [animated, az]);

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <SvgLinearGradient id="crownGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFD700" />
          <Stop offset="0.5" stopColor="#FFA500" />
          <Stop offset="1" stopColor="#FF8C00" />
        </SvgLinearGradient>
        <RadialGradient id="crownGlow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFD700" stopOpacity="0.6" />
          <Stop offset="1" stopColor="#FFD700" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="32" cy="32" r="30" fill="url(#crownGlow)" />
      <Path
        d="M12 44L16 24L24 32L32 18L40 32L48 24L52 44H12Z"
        fill="url(#crownGrad)"
        stroke="#FFE066"
        strokeWidth="1.5"
      />
      <Circle cx="16" cy="22" r="4" fill="#FFD700" />
      <Circle cx="32" cy="14" r="5" fill="#FFD700" />
      <Circle cx="48" cy="22" r="4" fill="#FFD700" />
      <Rect x="12" y="44" width="40" height="6" rx="2" fill="url(#crownGrad)" />
    </Svg>
  );
};

// Sparkle/Star Icon
export const SparkleIcon = ({
  color = '#00E6CF',
  size = 16,
}: {
  color?: string;
  size?: number;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z"
      fill={color}
    />
  </Svg>
);

// Check Icon for features
export const CheckIcon = ({ color = '#00E6CF' }: { color?: string }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24">
    <Path
      d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
      fill={color}
    />
  </Svg>
);

// Signal Icon
export const SignalIcon = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <SvgLinearGradient id="signalGrad" x1="0" y1="1" x2="0" y2="0">
        <Stop offset="0" stopColor="#32D77E" />
        <Stop offset="1" stopColor="#00E6CF" />
      </SvgLinearGradient>
    </Defs>
    <Rect x="2" y="16" width="4" height="6" rx="1" fill="url(#signalGrad)" />
    <Rect x="8" y="12" width="4" height="10" rx="1" fill="url(#signalGrad)" />
    <Rect x="14" y="8" width="4" height="14" rx="1" fill="url(#signalGrad)" />
    <Rect x="20" y="4" width="4" height="18" rx="1" fill="url(#signalGrad)" />
  </Svg>
);

// Terminal Icon
export const TerminalIcon = ({ size = 24 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <SvgLinearGradient id="terminalGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#C27AFF" />
        <Stop offset="1" stopColor="#AD46FF" />
      </SvgLinearGradient>
    </Defs>
    <Rect
      x="2"
      y="4"
      width="20"
      height="16"
      rx="2"
      fill="none"
      stroke="url(#terminalGrad)"
      strokeWidth="2"
    />
    <Path
      d="M6 8L10 12L6 16"
      fill="none"
      stroke="url(#terminalGrad)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 16H18"
      stroke="url(#terminalGrad)"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);
