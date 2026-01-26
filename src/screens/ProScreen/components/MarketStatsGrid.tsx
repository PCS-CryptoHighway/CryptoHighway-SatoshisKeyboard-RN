/**
 * MarketStatsGrid Component
 * Grid layout for market statistics
 */

import React, { memo } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { styles, PRO_COLORS } from '../styles';
import { TradeQuoteAsset } from '../../../services/marketplace/marketplace.types';

interface MarketStatsGridProps {
  volume24h: string;
  high24h: string | null;
  low24h: string | null;
  bestBid: string | null;
  bestAsk: string | null;
  openOrders: number;
  quoteAsset: TradeQuoteAsset;
  quoteItemName: string | null;
}

interface StatItemProps {
  label: string;
  value: string;
  color?: string;
  isLast?: boolean;
  isBottom?: boolean;
  delay?: number;
}

const StatItem = memo(({ label, value, color, isLast, isBottom, delay = 0 }: StatItemProps) => (
  <Animated.View
    entering={FadeInDown.delay(delay).duration(300)}
    style={[
      styles.statItem,
      isLast && styles.statItemLast,
      isBottom && styles.statItemBottom,
    ]}
  >
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, color ? { color } : null]}>
      {value}
    </Text>
  </Animated.View>
));

const MarketStatsGrid: React.FC<MarketStatsGridProps> = memo(({
  volume24h,
  high24h,
  low24h,
  bestBid,
  bestAsk,
  openOrders,
  quoteAsset,
  quoteItemName,
}) => {
  const formatPrice = (price: string | null) => {
    if (!price) return '—';
    const p = parseFloat(price);
    if (quoteAsset === 'USD') {
      return `$${p.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    }
    return `${p.toLocaleString('en-US')} ${quoteItemName ?? ''}`;
  };

  const formatVolume = (vol: string) => {
    const v = parseFloat(vol || '0');
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
    return `$${v.toFixed(2)}`;
  };

  return (
    <Animated.View 
      entering={FadeIn.duration(400)}
      style={styles.statsGrid}
    >
      {/* Row 1 */}
      <StatItem
        label="24h Volume"
        value={formatVolume(volume24h)}
        delay={0}
      />
      <StatItem
        label="24h High"
        value={formatPrice(high24h)}
        color={PRO_COLORS.buyGreen}
        delay={50}
      />
      <StatItem
        label="24h Low"
        value={formatPrice(low24h)}
        color={PRO_COLORS.sellRed}
        isLast
        delay={100}
      />

      {/* Row 2 */}
      <StatItem
        label="Best Bid"
        value={formatPrice(bestBid)}
        color={PRO_COLORS.buyGreen}
        isBottom
        delay={150}
      />
      <StatItem
        label="Best Ask"
        value={formatPrice(bestAsk)}
        color={PRO_COLORS.sellRed}
        isBottom
        delay={200}
      />
      <StatItem
        label="Open Orders"
        value={openOrders.toLocaleString()}
        isLast
        isBottom
        delay={250}
      />
    </Animated.View>
  );
});

export default MarketStatsGrid;

