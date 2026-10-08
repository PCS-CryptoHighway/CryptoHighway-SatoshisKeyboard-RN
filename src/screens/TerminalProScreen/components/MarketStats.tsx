import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, StyleSheet } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { TradeQuoteAsset } from '../../../services/marketplace/marketplace.types';
import { seciliParaDili, yuzdeSabit } from '../../../sk/sayi/sayi';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../sk/para/yumusakPara';
import { p1xKisa, p1xMetni } from '../../../sk/para/sanalDolar';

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
  const { t } = useTranslation();
  const r = useRenk();

  const priceChangeNum = parseFloat(priceChange24h || '0');
  const isPositive = priceChangeNum >= 0;
  const changeColor = isPositive
    ? r('kazanc', K.tradeBuy)
    : r('zarar', K.tradeSell);

  const formatPrice = (price: string | null) => {
    if (!price) return '-';
    // Yumuşak para çifti: P1X defteri → sanal $ (÷100); eşya kotası kendi adıyla.
    if (yumusakParaMi(quoteAsset)) return p1xMetni(price, seciliParaDili());
    const p = parseFloat(price);
    return `${p.toLocaleString('en-US')} ${kurEtiketi(quoteAsset, quoteItemName)}`;
  };

  // Hacim kota cinsinden toplamdır (Server `update24hStats`): `$` yalnız yumuşak parada.
  const formatVolume = (vol: string) => {
    if (yumusakParaMi(quoteAsset)) return p1xKisa(vol || '0', seciliParaDili());
    const v = parseFloat(vol || '0');
    const ad = kurEtiketi(quoteAsset, quoteItemName);
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M ${ad}`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K ${ad}`;
    return `${v.toLocaleString('en-US')} ${ad}`;
  };

  return (
    <View style={styles.container}>
      {/* Last Price - Main stat */}
      <View style={styles.mainStat}>
        <Text
          style={[styles.mainStatLabel, { color: r('soluk', K.textMutedDark2) }]}
        >
          {t('terminalPro.lastPrice')}
        </Text>
        <Text
          style={[styles.mainStatValue, { color: r('metin', K.white2) }]}
        >
          {formatPrice(lastPrice)}
        </Text>
      </View>

      {/* Secondary Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: r('soluk', K.textMutedDark2) }]}>
            {t('terminalPro.change24h')}
          </Text>
          <Text style={[styles.statValue, { color: changeColor }]}>
            {isPositive ? '+' : ''}
            {yuzdeSabit(priceChangeNum, seciliParaDili())}
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: r('soluk', K.textMutedDark2) }]}>
            {t('terminalPro.volume24h')}
          </Text>
          <Text
            style={[styles.statValue, { color: r('metin', K.white2) }]}
          >
            {formatVolume(volume24h)}
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: r('kazanc', K.tradeBuy) }]}>
            {t('terminalPro.bestBid')}
          </Text>
          <Text
            style={[styles.statValue, { color: r('metin', K.white2) }]}
          >
            {formatPrice(bestBid)}
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: r('zarar', K.tradeSell) }]}>
            {t('terminalPro.bestAsk')}
          </Text>
          <Text
            style={[styles.statValue, { color: r('metin', K.white2) }]}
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
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(4),
  },
  mainStatValue: {
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    marginBottom: verticalScale(4),
  },
  statValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
  },
});

export default MarketStats;
