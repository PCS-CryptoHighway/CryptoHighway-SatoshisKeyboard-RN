/**
 * DepthChartPro Component
 * Visual depth chart with gradient bars
 */

import React, { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useStyles } from '../styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';
import { kotaFiyati } from '../kotaBicim';

interface DepthChartProProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  /** Çiftin kota kodu: yumuşak parada fiyat P1X defteridir (`kotaFiyati`). */
  quoteAsset: string;
}

const BAR_COUNT = 20;

const DepthChartPro: React.FC<DepthChartProProps> = memo(({ bids, asks, quoteAsset }) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const chartData = useMemo(() => {
    // Aggregate quantities for visualization
    const bidBars: number[] = [];
    const askBars: number[] = [];

    // Create cumulative depth for bids (descending prices)
    let bidCumulative = 0;
    const limitedBids = bids.slice(0, BAR_COUNT);
    limitedBids.forEach(bid => {
      bidCumulative += bid.quantity;
      bidBars.push(bidCumulative);
    });

    // Create cumulative depth for asks (ascending prices)
    let askCumulative = 0;
    const limitedAsks = asks.slice(0, BAR_COUNT);
    limitedAsks.forEach(ask => {
      askCumulative += ask.quantity;
      askBars.push(askCumulative);
    });

    // Normalize to percentages
    const maxBid = Math.max(...bidBars, 1);
    const maxAsk = Math.max(...askBars, 1);
    const maxValue = Math.max(maxBid, maxAsk);

    const normalizedBids = bidBars.map(v => (v / maxValue) * 100);
    const normalizedAsks = askBars.map(v => (v / maxValue) * 100);

    // Get price range for labels
    const minBidPrice = limitedBids[limitedBids.length - 1]?.price;
    const maxBidPrice = limitedBids[0]?.price;
    const minAskPrice = limitedAsks[0]?.price;
    const maxAskPrice = limitedAsks[limitedAsks.length - 1]?.price;

    return {
      bidBars: normalizedBids.reverse(), // Reverse for visual display
      askBars: normalizedAsks,
      minBidPrice: minBidPrice ? parseFloat(minBidPrice) : 0,
      maxBidPrice: maxBidPrice ? parseFloat(maxBidPrice) : 0,
      minAskPrice: minAskPrice ? parseFloat(minAskPrice) : 0,
      maxAskPrice: maxAskPrice ? parseFloat(maxAskPrice) : 0,
    };
  }, [bids, asks]);

  if (bids.length === 0 && asks.length === 0) {
    return null;
  }

  return (
    <Animated.View 
      entering={FadeIn.duration(400)}
      style={styles.depthChartContainer}
    >
      <Text style={styles.depthChartTitle}>{t('terminalPro.depthChart')}</Text>

      <View style={styles.depthChartBars}>
        {/* Bid Bars (left side) */}
        {chartData.bidBars.map((height, index) => (
          <Animated.View
            key={`bid-${index}`}
            entering={FadeInUp.delay(index * 20).duration(300)}
            style={[
              styles.depthChartBar,
              styles.depthChartBarBid,
              { height: `${Math.max(height, 4)}%`, opacity: 0.3 + (height / 100) * 0.7 },
            ]}
          />
        ))}

        {/* Center Divider */}
        <View style={{ width: 2, backgroundColor: r('cizgi', K.h27272A), marginHorizontal: 4 }} />

        {/* Ask Bars (right side) */}
        {chartData.askBars.map((height, index) => (
          <Animated.View
            key={`ask-${index}`}
            entering={FadeInUp.delay(index * 20).duration(300)}
            style={[
              styles.depthChartBar,
              styles.depthChartBarAsk,
              { height: `${Math.max(height, 4)}%`, opacity: 0.3 + (height / 100) * 0.7 },
            ]}
          />
        ))}
      </View>

      {/* Price Labels */}
      <View style={styles.depthChartLabels}>
        <Text style={styles.depthChartLabel}>
          {kotaFiyati(chartData.minBidPrice, quoteAsset)}
        </Text>
        <Text style={[styles.depthChartLabel, { color: r('kazanc', K.h00DC82) }]}>
          BID
        </Text>
        <Text style={[styles.depthChartLabel, { color: r('metinYumusak', K.hA1A1AA) }]}>
          |
        </Text>
        <Text style={[styles.depthChartLabel, { color: r('zarar', K.hFF4757) }]}>
          ASK
        </Text>
        <Text style={styles.depthChartLabel}>
          {kotaFiyati(chartData.maxAskPrice, quoteAsset)}
        </Text>
      </View>
    </Animated.View>
  );
});

export default DepthChartPro;

