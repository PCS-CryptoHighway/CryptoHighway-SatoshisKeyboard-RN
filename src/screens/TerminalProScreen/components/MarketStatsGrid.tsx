/**
 * MarketStatsGrid Component
 * Grid layout for market statistics
 */

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from '../../../sk/harf/Metin';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useStyles } from '../styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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

const StatItem = memo(({ label, value, color, isLast, isBottom, delay = 0 }: StatItemProps) => {
  const styles = useStyles();
  return (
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
  );
});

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
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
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
        label={t('terminalPro.volume24h')}
        value={formatVolume(volume24h)}
        delay={0}
      />
      <StatItem
        label={t('terminalPro.high24h')}
        value={formatPrice(high24h)}
        color={r('kazanc', K.h00DC82)}
        delay={50}
      />
      <StatItem
        label={t('terminalPro.low24h')}
        value={formatPrice(low24h)}
        color={r('zarar', K.hFF4757)}
        isLast
        delay={100}
      />

      {/* Row 2 */}
      <StatItem
        label={t('terminalPro.bestBid')}
        value={formatPrice(bestBid)}
        color={r('kazanc', K.h00DC82)}
        isBottom
        delay={150}
      />
      <StatItem
        label={t('terminalPro.bestAsk')}
        value={formatPrice(bestAsk)}
        color={r('zarar', K.hFF4757)}
        isBottom
        delay={200}
      />
      <StatItem
        label={t('terminalPro.openOrders')}
        value={openOrders.toLocaleString()}
        isLast
        isBottom
        delay={250}
      />
    </Animated.View>
  );
});

export default MarketStatsGrid;

