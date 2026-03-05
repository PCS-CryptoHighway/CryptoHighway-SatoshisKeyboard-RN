import React, { useRef, useEffect, memo } from 'react';
import { Text, TextStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useLiveTicker } from '../hook/useLiveTicker';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';

type PriceDirection = 'up' | 'down' | 'neutral';

type ThemedCoinPriceProps = {
  symbol: string;
  style?: StyleProp<TextStyle>;
  showFlash?: boolean;
  neutralColor?: string;
  prefix?: string;
  fallbackText?: string;
};

const AnimatedText = Animated.createAnimatedComponent(Text);

export const ThemedCoinPrice = memo(
  ({
    symbol,
    style,
    showFlash = true,
    neutralColor,
    prefix = '',
    fallbackText = '...',
  }: ThemedCoinPriceProps) => {
    const { theme } = useTheme();
    const { price, formattedPrice, isFallback } = useLiveTicker(symbol);
    const prevPriceRef = useRef<number>(0);
    const directionRef = useRef<PriceDirection>('neutral');

    // Flash animation
    const flashOpacity = useSharedValue(1);

    // Compute direction synchronously during render
    let direction: PriceDirection = directionRef.current;
    if (!isFallback && price > 0 && prevPriceRef.current > 0) {
      if (price > prevPriceRef.current) {
        direction = 'up';
      } else if (price < prevPriceRef.current) {
        direction = 'down';
      }
      // Keep previous direction if prices are equal
    }

    // Update refs and trigger flash after render

    useEffect(() => {
      if (price > 0) {
        // Detect actual price change for flash
        if (
          showFlash &&
          prevPriceRef.current > 0 &&
          price !== prevPriceRef.current
        ) {
          flashOpacity.value = withSequence(
            withTiming(0.5, { duration: 50, easing: Easing.out(Easing.quad) }),
            withTiming(1, { duration: 150, easing: Easing.in(Easing.quad) }),
          );
        }

        directionRef.current = direction;
        prevPriceRef.current = price;
      }
    }, [price, direction, showFlash, flashOpacity]);

    const getColor = () => {
      if (isFallback) {
        return neutralColor || theme.colors.onBackground;
      }
      switch (direction) {
        case 'up':
          return theme.colors.tradeBuy;
        case 'down':
          return theme.colors.tradeSell;
        default:
          return neutralColor || theme.colors.onBackground;
      }
    };

    const animatedStyle = useAnimatedStyle(() => ({
      opacity: isFallback ? 0.6 : flashOpacity.value,
    }));

    const displayText = isFallback
      ? fallbackText
      : `${prefix}${formattedPrice}`;

    return (
      <AnimatedText style={[style, { color: getColor() }, animatedStyle]}>
        {displayText}
      </AnimatedText>
    );
  },
);

// Simplified version without animation for performance-critical lists
export const ThemedCoinPriceSimple = memo(
  ({
    symbol,
    style,
    neutralColor,
    prefix = '',
    fallbackText = '-',
  }: Omit<ThemedCoinPriceProps, 'showFlash'>) => {
    const { theme } = useTheme();
    const { price, formattedPrice, isFallback } = useLiveTicker(symbol);
    const prevPriceRef = useRef<number>(0);
    const directionRef = useRef<PriceDirection>('neutral');

    // Compute direction synchronously during render
    let direction: PriceDirection = directionRef.current;
    if (!isFallback && price > 0 && prevPriceRef.current > 0) {
      if (price > prevPriceRef.current) {
        direction = 'up';
      } else if (price < prevPriceRef.current) {
        direction = 'down';
      }
    }

    // Update refs after render
    useEffect(() => {
      if (price > 0) {
        directionRef.current = direction;
        prevPriceRef.current = price;
      }
    }, [price, direction]);

    const getColor = () => {
      if (isFallback) {
        return neutralColor || theme.colors.onBackground;
      }
      switch (direction) {
        case 'up':
          return theme.colors.tradeBuy;
        case 'down':
          return theme.colors.tradeSell;
        default:
          return neutralColor || theme.colors.onBackground;
      }
    };

    const displayText = isFallback
      ? fallbackText
      : `${prefix}${formattedPrice}`;

    return (
      <Text
        style={[style, { color: getColor(), opacity: isFallback ? 0.6 : 1 }]}
      >
        {displayText}
      </Text>
    );
  },
);
