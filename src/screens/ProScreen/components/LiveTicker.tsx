/**
 * LiveTicker Component
 * Real-time price display with animated transitions
 */

import React, { useEffect, useRef, memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  interpolateColor,
  FadeIn,
} from 'react-native-reanimated';
import { styles, PRO_COLORS, PRO_FONTS } from '../styles';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import Svg, { Path } from 'react-native-svg';

interface LiveTickerProps {
  price: string | null;
  priceChange24h: string;
  quoteSymbol: string;
}

// Arrow icons
const ArrowUp = () => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 19V5M5 12L12 5L19 12"
      stroke={PRO_COLORS.buyGreen}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ArrowDown = () => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5V19M5 12L12 19L19 12"
      stroke={PRO_COLORS.sellRed}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LiveTicker: React.FC<LiveTickerProps> = memo(({
  price,
  priceChange24h,
  quoteSymbol,
}) => {
  const prevPriceRef = useRef<number | null>(null);
  const flashAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(1);

  const currentPrice = price ? parseFloat(price) : 0;
  const priceChangeNum = parseFloat(priceChange24h || '0');
  const isPositive = priceChangeNum >= 0;

  // Detect price direction change
  useEffect(() => {
    if (prevPriceRef.current !== null && currentPrice !== prevPriceRef.current) {
      const direction = currentPrice > prevPriceRef.current ? 1 : -1;
      
      // Flash animation
      flashAnim.value = direction;
      flashAnim.value = withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) });
      
      // Scale pulse
      scaleAnim.value = withSequence(
        withTiming(1.02, { duration: 100 }),
        withTiming(1, { duration: 200 })
      );
    }
    prevPriceRef.current = currentPrice;
  }, [currentPrice, flashAnim, scaleAnim]);

  const priceAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      flashAnim.value,
      [-1, 0, 1],
      [PRO_COLORS.sellRedGlow, 'transparent', PRO_COLORS.buyGreenGlow]
    );

    return {
      backgroundColor,
      transform: [{ scale: scaleAnim.value }],
    };
  });

  const formatPrice = (p: number) => {
    if (quoteSymbol === 'USD') {
      return `$${p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${p.toLocaleString('en-US')} ${quoteSymbol}`;
  };

  return (
    <Animated.View 
      entering={FadeIn.duration(300)}
      style={styles.tickerContainer}
    >
      <View style={styles.tickerRow}>
        {/* Main Price */}
        <Animated.View style={[localStyles.priceContainer, priceAnimatedStyle]}>
          <Text style={[
            styles.tickerPrice,
            isPositive ? styles.tickerPriceUp : styles.tickerPriceDown
          ]}>
            {price ? formatPrice(currentPrice) : '—'}
          </Text>
        </Animated.View>

        {/* Change Badge */}
        <View style={[
          styles.tickerChange,
          isPositive ? styles.tickerChangeUp : styles.tickerChangeDown
        ]}>
          {isPositive ? <ArrowUp /> : <ArrowDown />}
          <Text style={[
            styles.tickerChangeText,
            isPositive ? styles.tickerChangeTextUp : styles.tickerChangeTextDown,
            { marginLeft: 4 }
          ]}>
            {isPositive ? '+' : ''}{priceChangeNum.toFixed(2)}%
          </Text>
        </View>
      </View>

      {/* Subtext */}
      <Text style={styles.tickerSubtext}>
        24h Change • {quoteSymbol === 'USD' ? 'USD' : quoteSymbol} Market
      </Text>
    </Animated.View>
  );
});

const localStyles = StyleSheet.create({
  priceContainer: {
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
  },
});

export default LiveTicker;

