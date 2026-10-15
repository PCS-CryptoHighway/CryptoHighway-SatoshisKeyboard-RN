/**
 * OrderBookPro Component
 * Professional order book with animated depth bars
 */

import React, { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { View, ActivityIndicator } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import { buyukHarf } from '../../../sk/harf/harf';
import Animated, { FadeIn, FadeInRight, FadeInLeft } from 'react-native-reanimated';
import { useStyles } from '../styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';
import { seciliParaDili, yuzdeSabit } from '../../../sk/sayi/sayi';
import { kotaFiyati } from '../kotaBicim';

interface OrderBookProProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  isLoading: boolean;
  /** Çiftin kota kodu: yumuşak parada fiyat P1X defteridir (`kotaFiyati`). */
  quoteAsset: string;
}

const MAX_ROWS = 10;

// Single order row component
interface OrderRowProps {
  entry: IOrderBookEntry;
  side: 'bid' | 'ask';
  depthPercent: number;
  index: number;
  quoteAsset: string;
}

const OrderRow = memo(({ entry, side, depthPercent, index, quoteAsset }: OrderRowProps) => {
  const styles = useStyles();
  const isBid = side === 'bid';
  const fiyat = kotaFiyati(entry.price, quoteAsset);
  
  return (
    <Animated.View
      entering={isBid ? FadeInRight.delay(index * 30) : FadeInLeft.delay(index * 30)}
      style={styles.orderBookRow}
    >
      {/* Depth Bar */}
      <View
        style={[
          styles.orderBookDepthBar,
          isBid ? styles.orderBookDepthBarBid : styles.orderBookDepthBarAsk,
          { width: `${Math.min(depthPercent, 100)}%` },
        ]}
      />

      {/* Content - Bid side (right aligned) */}
      {isBid ? (
        <>
          <Text style={[styles.orderBookQty, styles.orderBookQtyBid]}>
            {entry.quantity.toLocaleString()}
          </Text>
          <Text style={[styles.orderBookPrice, styles.orderBookPriceBid]}>
            {fiyat}
          </Text>
        </>
      ) : (
        <>
          <Text style={[styles.orderBookPrice, styles.orderBookPriceAsk]}>
            {fiyat}
          </Text>
          <Text style={[styles.orderBookQty, styles.orderBookQtyAsk]}>
            {entry.quantity.toLocaleString()}
          </Text>
        </>
      )}
    </Animated.View>
  );
});

const OrderBookPro: React.FC<OrderBookProProps> = memo(({
  bids,
  asks,
  isLoading,
  quoteAsset,
}) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  // Calculate max quantities for depth bars
  const { displayedBids, displayedAsks, maxQty, spread, spreadPercent } = useMemo(() => {
    const limitedBids = bids.slice(0, MAX_ROWS);
    const limitedAsks = asks.slice(0, MAX_ROWS);
    
    const maxBidQty = Math.max(...limitedBids.map(b => b.quantity), 1);
    const maxAskQty = Math.max(...limitedAsks.map(a => a.quantity), 1);
    const maxQuantity = Math.max(maxBidQty, maxAskQty);

    // Calculate spread
    const bestBid = limitedBids[0]?.price ? parseFloat(limitedBids[0].price) : 0;
    const bestAsk = limitedAsks[0]?.price ? parseFloat(limitedAsks[0].price) : 0;
    const spreadValue = bestAsk > 0 && bestBid > 0 ? bestAsk - bestBid : 0;
    const spreadPercentValue = bestBid > 0 ? (spreadValue / bestBid) * 100 : 0;

    return {
      displayedBids: limitedBids,
      displayedAsks: limitedAsks,
      maxQty: maxQuantity,
      spread: spreadValue,
      spreadPercent: spreadPercentValue,
    };
  }, [bids, asks]);

  // Loading state
  if (isLoading && bids.length === 0 && asks.length === 0) {
    return (
      <View style={styles.orderBookContainer}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={r('vurgu', K.h8B5CF6)} />
          <Text style={styles.loadingText}>{t('terminalPro.loadingOrderBook')}</Text>
        </View>
      </View>
    );
  }

  return (
    <Animated.View 
      entering={FadeIn.duration(400)}
      style={styles.orderBookContainer}
    >
      {/* Header */}
      <View style={styles.orderBookHeader}>
        <View style={styles.orderBookHeaderCell}>
          <Text style={styles.orderBookHeaderText}>{buyukHarf(t('terminalPro.qty'), 'dil')}</Text>
        </View>
        <View style={styles.orderBookHeaderCell}>
          <Text style={[styles.orderBookHeaderText, styles.orderBookHeaderTextRight, { color: r('kazanc', K.h00DC82) }]}>
            {buyukHarf(t('terminalPro.bidShort'), 'dil')}
          </Text>
        </View>
        <View style={styles.orderBookHeaderCell}>
          <Text style={[styles.orderBookHeaderText, { color: r('zarar', K.hFF4757) }]}>
            {buyukHarf(t('terminalPro.askShort'), 'dil')}
          </Text>
        </View>
        <View style={styles.orderBookHeaderCell}>
          <Text style={[styles.orderBookHeaderText, styles.orderBookHeaderTextRight]}>
            {buyukHarf(t('terminalPro.qty'), 'dil')}
          </Text>
        </View>
      </View>

      {/* Order Book Body */}
      <View style={styles.orderBookBody}>
        {/* Bids Side */}
        <View style={styles.orderBookSide}>
          {displayedBids.length > 0 ? (
            displayedBids.map((bid, index) => (
              <OrderRow
                quoteAsset={quoteAsset}
                key={`bid-${index}`}
                entry={bid}
                side="bid"
                depthPercent={(bid.quantity / maxQty) * 100}
                index={index}
              />
            ))
          ) : (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>{t('terminalPro.noBids')}</Text>
            </View>
          )}
        </View>

        {/* Asks Side */}
        <View style={styles.orderBookSide}>
          {displayedAsks.length > 0 ? (
            displayedAsks.map((ask, index) => (
              <OrderRow
                quoteAsset={quoteAsset}
                key={`ask-${index}`}
                entry={ask}
                side="ask"
                depthPercent={(ask.quantity / maxQty) * 100}
                index={index}
              />
            ))
          ) : (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>{t('terminalPro.noAsks')}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Spread */}
      <View style={styles.orderBookSpread}>
        <Text style={styles.orderBookSpreadText}>{t('terminalPro.spread')}</Text>
        <Text style={styles.orderBookSpreadValue}>
          {kotaFiyati(spread, quoteAsset)} ({yuzdeSabit(spreadPercent, seciliParaDili())})
        </Text>
      </View>
    </Animated.View>
  );
});

export default OrderBookPro;

