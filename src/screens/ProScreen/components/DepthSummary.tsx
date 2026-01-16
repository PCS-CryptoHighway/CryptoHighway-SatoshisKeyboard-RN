import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';

interface DepthSummaryProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  availableForBuy: number;
  availableForSale: number;
}

const DepthSummary: React.FC<DepthSummaryProps> = ({
  bids,
  asks,
  availableForBuy,
  availableForSale,
}) => {
  const { theme } = useTheme();

  // Calculate totals
  const totalBidOrders = bids.reduce((sum, b) => sum + b.orderCount, 0);
  const totalAskOrders = asks.reduce((sum, a) => sum + a.orderCount, 0);
  const totalBidVolume = bids.reduce(
    (sum, b) => sum + b.quantity * parseFloat(b.price),
    0,
  );
  const totalAskVolume = asks.reduce(
    (sum, a) => sum + a.quantity * parseFloat(a.price),
    0,
  );

  const formatVolume = (vol: number) => {
    if (vol >= 1_000_000) return `$${(vol / 1_000_000).toFixed(1)}M`;
    if (vol >= 1_000) return `$${(vol / 1_000).toFixed(1)}K`;
    return `$${vol.toFixed(0)}`;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        Market Depth
      </Text>

      <View style={styles.cardsRow}>
        {/* Buy side card */}
        <View
          style={[styles.card, { backgroundColor: theme.colors.trade.buyDim }]}
        >
          <Text style={[styles.cardTitle, { color: theme.colors.trade.buy }]}>
            BUY SIDE
          </Text>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: theme.colors.text.muted }]}
            >
              Open Orders
            </Text>
            <Text
              style={[styles.cardValue, { color: theme.colors.onBackground }]}
            >
              {totalBidOrders}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: theme.colors.text.muted }]}
            >
              Available Qty
            </Text>
            <Text
              style={[styles.cardValue, { color: theme.colors.onBackground }]}
            >
              {availableForBuy.toLocaleString()}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: theme.colors.text.muted }]}
            >
              Total Volume
            </Text>
            <Text
              style={[styles.cardValue, { color: theme.colors.onBackground }]}
            >
              {formatVolume(totalBidVolume)}
            </Text>
          </View>
        </View>

        {/* Sell side card */}
        <View
          style={[styles.card, { backgroundColor: theme.colors.trade.sellDim }]}
        >
          <Text style={[styles.cardTitle, { color: theme.colors.trade.sell }]}>
            SELL SIDE
          </Text>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: theme.colors.text.muted }]}
            >
              Open Orders
            </Text>
            <Text
              style={[styles.cardValue, { color: theme.colors.onBackground }]}
            >
              {totalAskOrders}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: theme.colors.text.muted }]}
            >
              Available Qty
            </Text>
            <Text
              style={[styles.cardValue, { color: theme.colors.onBackground }]}
            >
              {availableForSale.toLocaleString()}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: theme.colors.text.muted }]}
            >
              Total Volume
            </Text>
            <Text
              style={[styles.cardValue, { color: theme.colors.onBackground }]}
            >
              {formatVolume(totalAskVolume)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(32),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(12),
  },
  cardsRow: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  card: {
    flex: 1,
    borderRadius: moderateScale(12),
    padding: moderateScale(14),
  },
  cardTitle: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(12),
    letterSpacing: 1,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
  },
  cardLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  cardValue: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(13),
  },
});

export default DepthSummary;
