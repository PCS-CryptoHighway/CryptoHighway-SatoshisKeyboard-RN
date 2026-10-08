import { useTranslation } from 'react-i18next';
import React from 'react';
import { View, Text } from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { useSymbolStats } from '../../../../../../hook/useSymbolStats';
import { formatSmartPrice } from '../../../../../../utils/formatter';
import { formatNumberShort } from '../../../../../../utils/price';
import { moderateScale } from '../../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { seciliParaDili, yuzdeSabit } from '../../../../../../sk/sayi/sayi';

const SymbolStats = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const stats = useSymbolStats(selectedSymbol);

  const isProfit = stats.pnl24hUsd >= 0;
  const pnlColor = isProfit
    ? r('kazanc', K.pnlGreen)
    : r('zarar', K.tradeSell);
  const pnlBgColor = isProfit
    ? r('kazanc', K.pnlGreenBg, 0.1)
    : r('zarar', K.error10, 0.1);

  const formattedPnlUsd = stats.isFallback
    ? '-'
    : `${isProfit ? '+' : ''}$${formatSmartPrice(Math.abs(stats.pnl24hUsd))}`;
  const formattedPnlPercent = stats.isFallback
    ? '-'
    : `${isProfit ? '+' : ''}${yuzdeSabit(stats.pnl24hPercent, seciliParaDili())}`;

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Text
          style={styles.currentPrice}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          ${stats.isFallback ? '-' : stats.formattedPrice}
        </Text>
        <View style={styles.pnlRow}>
          <View style={styles.pnlBadge}>
            <Text style={[styles.pnlText, { color: pnlColor }]}>
              {formattedPnlUsd}
            </Text>
          </View>
          <View
            style={[
              styles.pnlBadge,
              styles.pnlPercentBadge,
              { backgroundColor: pnlBgColor },
            ]}
          >
            <Text
              style={[
                styles.pnlText,
                { color: pnlColor, fontFamily: 'Inter-Medium' },
              ]}
            >
              {formattedPnlPercent}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        <StatRow
          label={t('symbolStats.vol24h')}
          value={
            stats.isFallback ? '-' : `$${formatNumberShort(stats.volume24h)}`
          }
        />
        <StatRow
          label={t('symbolStats.high24h')}
          value={stats.isFallback ? '-' : `$${formatSmartPrice(stats.high24h)}`}
        />
        <StatRow
          label={t('symbolStats.low24h')}
          value={stats.isFallback ? '-' : `$${formatSmartPrice(stats.low24h)}`}
        />
      </View>
    </View>
  );
};

type StatRowProps = {
  label: string;
  value: string;
};

const StatRow = ({ label, value }: StatRowProps) => {
  const styles = useStyles();
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
};

export default React.memo(SymbolStats);

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leftSection: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  currentPrice: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(30),
    color: r('metin', K.white),
    flexShrink: 1,
  },
  pnlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  pnlBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  pnlPercentBadge: {
    borderWidth: 0,
  },
  pnlText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
  },
  rightSection: {
    alignSelf: 'stretch',
    width: moderateScale(140),
    flexShrink: 0,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
  },
  statValue: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: r('metin', K.white),
  },
}));
