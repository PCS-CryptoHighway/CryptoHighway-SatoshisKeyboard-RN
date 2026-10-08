/**
 * DepthSummaryPro Component
 * Buy/Sell depth cards with visual indicators
 */

import React, { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { useStyles } from '../styles';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';

interface DepthSummaryProProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  availableForBuy: number;
  availableForSale: number;
}

const DepthSummaryPro: React.FC<DepthSummaryProProps> = memo(({
  bids,
  asks,
  availableForBuy,
  availableForSale,
}) => {
  const { t } = useTranslation();
  const styles = useStyles();
  const stats = useMemo(() => {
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

    return {
      totalBidOrders,
      totalAskOrders,
      totalBidVolume,
      totalAskVolume,
    };
  }, [bids, asks]);

  const formatVolume = (vol: number) => {
    if (vol >= 1_000_000) return `$${(vol / 1_000_000).toFixed(2)}M`;
    if (vol >= 1_000) return `$${(vol / 1_000).toFixed(2)}K`;
    return `$${vol.toFixed(0)}`;
  };

  return (
    <View style={styles.depthCardsContainer}>
      {/* Buy Side Card */}
      <Animated.View
        entering={FadeInLeft.duration(400)}
        style={[styles.depthCard, styles.depthCardBuy]}
      >
        <View style={styles.depthCardHeader}>
          <View style={[styles.depthCardDot, styles.depthCardDotBuy]} />
          <Text style={[styles.depthCardTitle, styles.depthCardTitleBuy]}>
            {t('terminalPro.buySide')}
          </Text>
        </View>

        <View style={styles.depthCardRow}>
          <Text style={styles.depthCardLabel}>{t('terminalPro.openOrders')}</Text>
          <Text style={styles.depthCardValue}>{stats.totalBidOrders}</Text>
        </View>

        <View style={styles.depthCardRow}>
          <Text style={styles.depthCardLabel}>{t('terminalPro.availableQty')}</Text>
          <Text style={styles.depthCardValue}>
            {availableForBuy.toLocaleString()}
          </Text>
        </View>

        <View style={styles.depthCardRow}>
          <Text style={styles.depthCardLabel}>{t('terminalPro.totalVolume')}</Text>
          <Text style={styles.depthCardValue}>
            {formatVolume(stats.totalBidVolume)}
          </Text>
        </View>
      </Animated.View>

      {/* Sell Side Card */}
      <Animated.View
        entering={FadeInRight.duration(400)}
        style={[styles.depthCard, styles.depthCardSell]}
      >
        <View style={styles.depthCardHeader}>
          <View style={[styles.depthCardDot, styles.depthCardDotSell]} />
          <Text style={[styles.depthCardTitle, styles.depthCardTitleSell]}>
            {t('terminalPro.sellSide')}
          </Text>
        </View>

        <View style={styles.depthCardRow}>
          <Text style={styles.depthCardLabel}>{t('terminalPro.openOrders')}</Text>
          <Text style={styles.depthCardValue}>{stats.totalAskOrders}</Text>
        </View>

        <View style={styles.depthCardRow}>
          <Text style={styles.depthCardLabel}>{t('terminalPro.availableQty')}</Text>
          <Text style={styles.depthCardValue}>
            {availableForSale.toLocaleString()}
          </Text>
        </View>

        <View style={styles.depthCardRow}>
          <Text style={styles.depthCardLabel}>{t('terminalPro.totalVolume')}</Text>
          <Text style={styles.depthCardValue}>
            {formatVolume(stats.totalAskVolume)}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
});

export default DepthSummaryPro;

