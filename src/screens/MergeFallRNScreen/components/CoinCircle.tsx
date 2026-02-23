import React, { useEffect } from 'react';
import { Circle, Text as SvgText } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useGameHaptics } from '../hooks/useGameHaptics';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CoinCircleProps {
  id: number;
  x: number;
  y: number;
  radius: number;
  color: string;
  symbol: string;
  name: string;
  tier: number;
  merging: boolean;
}

const CoinCircle: React.FC<CoinCircleProps> = ({
  x, y, radius, color, symbol, tier, merging,
}) => {
  const { triggerMerge } = useGameHaptics();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (merging) {
      scale.value = withSequence(
        withTiming(1.35, { duration: 80 }),
        withTiming(0, { duration: 120 }),
      );
      runOnJS(triggerMerge)(tier);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merging]);

  const animatedProps = useAnimatedProps(() => ({
    r: radius * scale.value,
  }));

  const fontSize = Math.max(radius * 0.45, 8);

  return (
    <>
      <AnimatedCircle
        cx={x}
        cy={y}
        fill={color}
        animatedProps={animatedProps}
        opacity={0.92}
      />
      {/* Coin label */}
      <SvgText
        x={x}
        y={y + fontSize * 0.35}
        fontSize={fontSize}
        fontFamily="DMSans-Bold"
        fill="#fff"
        textAnchor="middle"
        opacity={0.9}
        pointerEvents="none"
      >
        {symbol}
      </SvgText>
    </>
  );
};

export default React.memo(CoinCircle);
