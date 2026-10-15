import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import { buyukHarf } from '../../../sk/harf/harf';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';
import { kotaFiyati } from '../kotaBicim';

interface OrderBookProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  isLoading: boolean;
  /** Çiftin kota kodu: yumuşak parada fiyat P1X defteridir (`kotaFiyati`). */
  quoteAsset: string;
}

const MAX_ROWS = 8;

const OrderBook: React.FC<OrderBookProps> = ({ bids, asks, isLoading, quoteAsset }) => {
  const { t } = useTranslation();
  const r = useRenk();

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
      ? r('kazanc', K.tradeBuyDim, 0.2)
      : r('zarar', K.tradeSellDim, 0.2);
    const textColor = isBid
      ? r('kazanc', K.tradeBuy)
      : r('zarar', K.tradeSell);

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
                style={[styles.quantity, { color: r('metinYumusak', K.textMutedDark) }]}
              >
                {entry.quantity.toLocaleString()}
              </Text>
              <Text
                style={[styles.orderCount, { color: r('soluk', K.textMutedDark2) }]}
              >
                ({entry.orderCount})
              </Text>
              <Text style={[styles.price, { color: textColor }]}>
                {kotaFiyati(entry.price, quoteAsset)}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.price, { color: textColor }]}>
                {kotaFiyati(entry.price, quoteAsset)}
              </Text>
              <Text
                style={[styles.orderCount, { color: r('soluk', K.textMutedDark2) }]}
              >
                ({entry.orderCount})
              </Text>
              <Text
                style={[styles.quantity, { color: r('metinYumusak', K.textMutedDark) }]}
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
      <Text style={[styles.title, { color: r('metin', K.white2) }]}>
        {t('terminalPro.orderBook')}
      </Text>

      {isLoading && bids.length === 0 && asks.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
        </View>
      ) : (
        <View style={styles.bookContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.headerSide, styles.bidHeader]}>
              <Text
                style={[styles.headerText, { color: r('soluk', K.textMutedDark2) }]}
              >
                {buyukHarf(t('terminalPro.qty'), 'dil')}
              </Text>
              <Text
                style={[styles.headerText, { color: r('kazanc', K.tradeBuy) }]}
              >
                {buyukHarf(t('terminalPro.bidPrice'), 'dil')}
              </Text>
            </View>
            <View style={[styles.headerSide, styles.askHeader]}>
              <Text
                style={[styles.headerText, { color: r('zarar', K.tradeSell) }]}
              >
                {buyukHarf(t('terminalPro.askPrice'), 'dil')}
              </Text>
              <Text
                style={[styles.headerText, { color: r('soluk', K.textMutedDark2) }]}
              >
                {buyukHarf(t('terminalPro.qty'), 'dil')}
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
                      { color: r('soluk', K.textMutedDark2) },
                    ]}
                  >
                    {t('terminalPro.noBids')}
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
                      { color: r('soluk', K.textMutedDark2) },
                    ]}
                  >
                    {t('terminalPro.noAsks')}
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
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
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
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    minWidth: moderateScale(60),
  },
  quantity: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    minWidth: moderateScale(40),
  },
  orderCount: {
    fontFamily: 'Inter-Regular',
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
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
  },
});

export default OrderBook;
