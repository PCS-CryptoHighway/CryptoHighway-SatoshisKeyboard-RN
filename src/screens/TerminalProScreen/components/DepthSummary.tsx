import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, StyleSheet } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { IOrderBookEntry } from '../../../services/marketplace/marketplace.types';
import { kotaKisa } from '../kotaBicim';

interface DepthSummaryProps {
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  availableForBuy: number;
  availableForSale: number;
  /** Çiftin kota kodu: fiyat×adet toplamı kota birimindedir (`kotaKisa`). */
  quoteAsset: string;
}

const DepthSummary: React.FC<DepthSummaryProps> = ({
  bids,
  asks,
  availableForBuy,
  availableForSale,
  quoteAsset,
}) => {
  const { t } = useTranslation();
  const r = useRenk();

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

  const formatVolume = (vol: number) => kotaKisa(vol, quoteAsset);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: r('metin', K.white2) }]}>
        {t('terminalPro.marketDepth')}
      </Text>

      <View style={styles.cardsRow}>
        {/* Buy side card */}
        <View
          style={[styles.card, { backgroundColor: r('kazanc', K.tradeBuyDim, 0.2) }]}
        >
          <Text style={[styles.cardTitle, { color: r('kazanc', K.tradeBuy) }]}>
            {t('terminalPro.buySideCaps')}
          </Text>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {t('terminalPro.openOrders')}
            </Text>
            <Text
              style={[styles.cardValue, { color: r('metin', K.white2) }]}
            >
              {totalBidOrders}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {t('terminalPro.availableQty')}
            </Text>
            <Text
              style={[styles.cardValue, { color: r('metin', K.white2) }]}
            >
              {availableForBuy.toLocaleString()}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {t('terminalPro.totalVolume')}
            </Text>
            <Text
              style={[styles.cardValue, { color: r('metin', K.white2) }]}
            >
              {formatVolume(totalBidVolume)}
            </Text>
          </View>
        </View>

        {/* Sell side card */}
        <View
          style={[styles.card, { backgroundColor: r('zarar', K.tradeSellDim, 0.2) }]}
        >
          <Text style={[styles.cardTitle, { color: r('zarar', K.tradeSell) }]}>
            {t('terminalPro.sellSideCaps')}
          </Text>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {t('terminalPro.openOrders')}
            </Text>
            <Text
              style={[styles.cardValue, { color: r('metin', K.white2) }]}
            >
              {totalAskOrders}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {t('terminalPro.availableQty')}
            </Text>
            <Text
              style={[styles.cardValue, { color: r('metin', K.white2) }]}
            >
              {availableForSale.toLocaleString()}
            </Text>
          </View>

          <View style={styles.cardRow}>
            <Text
              style={[styles.cardLabel, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {t('terminalPro.totalVolume')}
            </Text>
            <Text
              style={[styles.cardValue, { color: r('metin', K.white2) }]}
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
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
  },
  cardValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
});

export default DepthSummary;
