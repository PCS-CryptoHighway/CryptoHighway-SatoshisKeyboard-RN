/**
 * LiveTicker Component
 * Real-time price display with animated transitions
 */

import React, { useEffect, useRef, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  interpolateColor,
  FadeIn,
} from 'react-native-reanimated';
import { useStyles } from '../styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import Svg, { Path } from 'react-native-svg';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../sk/para/yumusakPara';
import { p1xMetni } from '../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../sk/sayi/sayi';

interface LiveTickerProps {
  price: string | null;
  priceChange24h: string;
  quoteSymbol: string;
}

// Arrow icons
const ArrowUp = () => {
  const r = useRenk();
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 19V5M5 12L12 5L19 12"
        stroke={r('kazanc', K.h00DC82)}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const ArrowDown = () => {
  const r = useRenk();
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 5V19M5 12L12 19L19 12"
        stroke={r('zarar', K.hFF4757)}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const LiveTicker: React.FC<LiveTickerProps> = memo(({
  price,
  priceChange24h,
  quoteSymbol,
}) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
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

  const sellGlow = r('zarar', K.aFF4757_25, 0.25);
  const buyGlow = r('kazanc', K.a00DC82_25, 0.25);

  const priceAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      flashAnim.value,
      [-1, 0, 1],
      [sellGlow, 'transparent', buyGlow]
    );

    return {
      backgroundColor,
      transform: [{ scale: scaleAnim.value }],
    };
  });

  const formatPrice = (p: number) => {
    // Yumuşak para çifti: P1X defteri → sanal $ (÷100, seçili dil).
    if (yumusakParaMi(quoteSymbol)) return p1xMetni(p, seciliParaDili());
    return `${p.toLocaleString('en-US')} ${kurEtiketi(quoteSymbol)}`;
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
            {isPositive ? '+' : ''}{yuzdeSabit(priceChangeNum, seciliParaDili())}
          </Text>
        </View>
      </View>

      {/* Subtext */}
      <Text style={styles.tickerSubtext}>
        {t('terminalPro.change24hMarket', { quote: kurEtiketi(quoteSymbol) })}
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

