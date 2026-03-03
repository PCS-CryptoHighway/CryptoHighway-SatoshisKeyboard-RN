import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';

interface OrderBookProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  isLoading: boolean;
}

const MAX_ROWS = 8;

const OrderBook: React.FC<OrderBookProps> = ({ bids, asks, isLoading }) => {
  const { theme } = useTheme();

  // Get max quantity for depth bar calculation
  const maxBidQty = Math.max(...bids.map(b => b.quantity), 1);
  const maxAskQty = Math.max(...asks.map(a => a.quantity), 1);
  const maxQty = Math.max(maxBidQty, maxAskQty);

  // Limit to MAX_ROWS and sort properly
  const displayedBids = bids.slice(0, MAX_ROWS); // highest first
  const displayedAsks = asks.slice(0, MAX_ROWS); // lowest first

  const renderRow = (
    entry: IOrderBookEntry,
    side: 'bid' | 'ask',
    index: number,
  ) => {
    const depthPercent = (entry.quantity / maxQty) * 100;
    const isBid = side === 'bid';
    const bgColor = isBid
      ? theme.colors.trade.buyDim
      : theme.colors.trade.sellDim;
    const textColor = isBid ? theme.colors.trade.buy : theme.colors.trade.sell;

    return (
      <View key={`${side}-${index}`} style={styles.row}>
        {/* Depth bar (background) */}
        <View
          style={[
            styles.depthBar,
            {
              backgroundColor: bgColor,
              width: `${depthPercent}%`,
              [isBid ? 'right' : 'left']: 0,
            },
          ]}
        />

        {/* Content */}
        <View style={styles.rowContent}>
          {isBid ? (
            <>
              <Text
                style={[styles.quantity, { color: theme.colors.text.muted }]}
              >
                {entry.quantity.toLocaleString()}
              </Text>
              <Text
                style={[styles.orderCount, { color: theme.colors.text.muted2 }]}
              >
                ({entry.orderCount})
              </Text>
              <Text style={[styles.price, { color: textColor }]}>
                ${parseFloat(entry.price).toLocaleString()}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.price, { color: textColor }]}>
                ${parseFloat(entry.price).toLocaleString()}
              </Text>
              <Text
                style={[styles.orderCount, { color: theme.colors.text.muted2 }]}
              >
                ({entry.orderCount})
              </Text>
              <Text
                style={[styles.quantity, { color: theme.colors.text.muted }]}
              >
                {entry.quantity.toLocaleString()}
              </Text>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        Order Book
      </Text>

      {isLoading && bids.length === 0 && asks.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      ) : (
        <View style={styles.bookContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.headerSide, styles.bidHeader]}>
              <Text
                style={[styles.headerText, { color: theme.colors.text.muted2 }]}
              >
                Qty
              </Text>
              <Text
                style={[styles.headerText, { color: theme.colors.trade.buy }]}
              >
                Bid Price
              </Text>
            </View>
            <View style={[styles.headerSide, styles.askHeader]}>
              <Text
                style={[styles.headerText, { color: theme.colors.trade.sell }]}
              >
                Ask Price
              </Text>
              <Text
                style={[styles.headerText, { color: theme.colors.text.muted2 }]}
              >
                Qty
              </Text>
            </View>
          </View>

          {/* Order book rows */}
          <View style={styles.booksWrapper}>
            {/* Bids side */}
            <View style={styles.bookSide}>
              {displayedBids.length > 0 ? (
                displayedBids.map((bid, i) => renderRow(bid, 'bid', i))
              ) : (
                <View style={styles.emptyBook}>
                  <Text
                    style={[
                      styles.emptyText,
                      { color: theme.colors.text.muted2 },
                    ]}
                  >
                    No bids
                  </Text>
                </View>
              )}
            </View>

            {/* Asks side */}
            <View style={styles.bookSide}>
              {displayedAsks.length > 0 ? (
                displayedAsks.map((ask, i) => renderRow(ask, 'ask', i))
              ) : (
                <View style={styles.emptyBook}>
                  <Text
                    style={[
                      styles.emptyText,
                      { color: theme.colors.text.muted2 },
                    ]}
                  >
                    No asks
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(24),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(12),
  },
  bookContainer: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    paddingVertical: verticalScale(8),
    paddingHorizontal: moderateScale(12),
  },
  headerSide: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bidHeader: {
    paddingRight: moderateScale(8),
  },
  askHeader: {
    paddingLeft: moderateScale(8),
  },
  headerText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(11),
    textTransform: 'uppercase',
  },
  booksWrapper: {
    flexDirection: 'row',
  },
  bookSide: {
    flex: 1,
  },
  row: {
    position: 'relative',
    height: verticalScale(32),
    justifyContent: 'center',
  },
  depthBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
    zIndex: 1,
  },
  price: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(13),
    minWidth: moderateScale(60),
  },
  quantity: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    minWidth: moderateScale(40),
  },
  orderCount: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(10),
  },
  loadingContainer: {
    height: verticalScale(200),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyBook: {
    height: verticalScale(100),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(13),
  },
});

export default OrderBook;
