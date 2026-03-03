import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { TradeQuoteAsset } from '../../../services/marketplace/marketplace.types';

interface MarketStatsProps {
  lastPrice: string | null;
  priceChange24h: string;
  volume24h: string;
  bestBid: string | null;
  bestAsk: string | null;
  quoteAsset: TradeQuoteAsset;
  quoteItemName: string | null;
}

const MarketStats: React.FC<MarketStatsProps> = ({
  lastPrice,
  priceChange24h,
  volume24h,
  bestBid,
  bestAsk,
  quoteAsset,
  quoteItemName,
}) => {
  const { theme } = useTheme();

  const priceChangeNum = parseFloat(priceChange24h || '0');
  const isPositive = priceChangeNum >= 0;
  const changeColor = isPositive
    ? theme.colors.trade.buy
    : theme.colors.trade.sell;

  const formatPrice = (price: string | null) => {
    if (!price) return '-';
    const p = parseFloat(price);
    if (quoteAsset === 'USD') {
      return `$${p.toLocaleString('en-US')}`;
    }
    return `${p.toLocaleString('en-US')} ${quoteItemName ?? ''}`;
  };

  const formatVolume = (vol: string) => {
    const v = parseFloat(vol || '0');
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
    return `$${v.toLocaleString('en-US')}`;
  };

  return (
    <View style={styles.container}>
      {/* Last Price - Main stat */}
      <View style={styles.mainStat}>
        <Text
          style={[styles.mainStatLabel, { color: theme.colors.text.muted2 }]}
        >
          Last Price
        </Text>
        <Text
          style={[styles.mainStatValue, { color: theme.colors.onBackground }]}
        >
          {formatPrice(lastPrice)}
        </Text>
      </View>

      {/* Secondary Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: theme.colors.text.muted2 }]}>
            24h Change
          </Text>
          <Text style={[styles.statValue, { color: changeColor }]}>
            {isPositive ? '+' : ''}
            {priceChangeNum.toFixed(2)}%
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: theme.colors.text.muted2 }]}>
            24h Volume
          </Text>
          <Text
            style={[styles.statValue, { color: theme.colors.onBackground }]}
          >
            {formatVolume(volume24h)}
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: theme.colors.trade.buy }]}>
            Best Bid
          </Text>
          <Text
            style={[styles.statValue, { color: theme.colors.onBackground }]}
          >
            {formatPrice(bestBid)}
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: theme.colors.trade.sell }]}>
            Best Ask
          </Text>
          <Text
            style={[styles.statValue, { color: theme.colors.onBackground }]}
          >
            {formatPrice(bestAsk)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(16),
  },
  mainStat: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  mainStatLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(4),
  },
  mainStatValue: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(32),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(11),
    marginBottom: verticalScale(4),
  },
  statValue: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(14),
  },
});

export default MarketStats;
