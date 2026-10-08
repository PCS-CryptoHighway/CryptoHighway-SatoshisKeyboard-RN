import React, { memo, useMemo } from 'react';
import { View, Text } from 'react-native';
import { ICurrentSignal } from '../services/signal.types';
import { useTranslation } from 'react-i18next';
import TrendChart from './TrendChart';
import RingChart from './RingChart';
import MacroEnvironmentBar from './MacroEnvironmentBar';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type CurrentMarketProps = {
  signal: ICurrentSignal;
};

const CurrentMarket = memo(({ signal }: CurrentMarketProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();

  const mtpiValues = useMemo(() => {
    const right =
      signal?.mtpiValue && signal.mtpiValue > 0
        ? Math.abs(signal.mtpiValue)
        : 0;
    const left =
      signal?.mtpiValue && signal.mtpiValue < 0
        ? Math.abs(signal.mtpiValue)
        : 0;
    return { right, left };
  }, [signal?.mtpiValue]);

  const ltpiValues = useMemo(() => {
    const right =
      signal?.ltpiValue && signal.ltpiValue > 0
        ? Math.abs(signal.ltpiValue)
        : 0;
    const left =
      signal?.ltpiValue && signal.ltpiValue < 0
        ? Math.abs(signal.ltpiValue)
        : 0;
    return { right, left };
  }, [signal?.ltpiValue]);

  const mtpiDisplayValue = useMemo(
    () => (signal?.mtpiValue ?? 0).toFixed(2),
    [signal?.mtpiValue],
  );
  const ltpiDisplayValue = useMemo(
    () => (signal?.ltpiValue ?? 0).toFixed(2),
    [signal?.ltpiValue],
  );

  const isMtpiPositive = (signal?.mtpiValue ?? 0) >= 0;
  const isLtpiPositive = (signal?.ltpiValue ?? 0) >= 0;

  return (
    <View style={[styles.card, { backgroundColor: r('kart', K.black20) }]}>
      {/* ── Top Section: Current Market = {marketTrend} + Slider ── */}
      <View style={styles.topSection}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.titleLabel, { color: r('metin', K.white2) }]}
          >
            {t('signal.currentMarket')}
          </Text>
          <Text style={[styles.titleEquals, { color: r('solukIkincil', K.white40) }]}>
            {' = '}
          </Text>
          <Text
            style={[
              styles.titleValue,
              {
                color:
                  (signal?.trendValue ?? 0) >= 0
                    ? r('kazanc', K.cyan)
                    : r('zarar', K.error),
              },
            ]}
          >
            {signal.marketTrend}
          </Text>
        </View>

        <TrendChart amount={signal.trendValue} />
      </View>

      <View style={styles.divider} />

      {/* ── Bottom Section: 3 Cards Row ── */}
      <View style={styles.cardsRow}>
        {/* Card 1: Macro Environment */}
        <View
          style={[
            styles.indicatorCard,
            { backgroundColor: r('girdi', K.black20) },
          ]}
        >
          <MacroEnvironmentBar
            value={parseFloat(signal.currentMarket) || 0}
            label={t('signal.macroEnvironment')}
          />
        </View>

        {/* Card 2: Long LTPI */}
        <View
          style={[
            styles.indicatorCard,
            { backgroundColor: r('girdi', K.black20) },
          ]}
        >
          <Text
            style={[styles.cardTitle, { color: r('metin', K.white2) }]}
          >
            Long
          </Text>
          <Text style={[styles.cardSubtitle, { color: r('solukIkincil', K.white40) }]}>
            {t('signal.trendProbabilityIndicator')}
          </Text>


          <View style={styles.gaugeContainer}>
            <RingChart
              rightProgress={ltpiValues.right}
              leftProgress={ltpiValues.left}
              label={t('signal.ltpi')}
              value={ltpiDisplayValue}
              valueColor={
                isLtpiPositive
                  ? r('kazanc', K.pnlPositive)
                  : r('zarar', K.error)
              }
              stateLabel={
                isLtpiPositive ? t('signal.positive') : t('signal.negative')
              }
              bottomLeftLabel="BEAR"
              bottomRightLabel="BULL"
            />
          </View>
        </View>

        {/* Card 3: Medium MTPI */}
        <View
          style={[
            styles.indicatorCard,
            { backgroundColor: r('girdi', K.black20) },
          ]}
        >
          <Text
            style={[styles.cardTitle, { color: r('metin', K.white2) }]}
          >
            {t('signal.mediumLabel')}
          </Text>
          <Text style={[styles.cardSubtitle, { color: r('solukIkincil', K.white40) }]}>
            {t('signal.trendProbabilityIndicator')}
          </Text>


          <View style={styles.gaugeContainer}>
            <RingChart
              rightProgress={mtpiValues.right}
              leftProgress={mtpiValues.left}
              label={t('signal.mtpi')}
              value={mtpiDisplayValue}
              valueColor={
                isMtpiPositive
                  ? r('kazanc', K.pnlPositive)
                  : r('zarar', K.error)
              }
              stateLabel={
                isMtpiPositive ? t('signal.positive') : t('signal.negative')
              }
              bottomLeftLabel={t('signal.down')}
              bottomRightLabel={t('signal.up')}
            />
          </View>
        </View>
      </View>
    </View>
  );
});

export default CurrentMarket;

const useStyles = ekranStili(r => ({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
    marginBottom: verticalScale(16),
  },
  topSection: {
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: verticalScale(12),
  },
  titleLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
  },
  titleEquals: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(15),
  },
  titleValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
  },
  divider: {
    height: 1,
    backgroundColor: r('cizgi', K.white5),
    marginVertical: verticalScale(12),
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(6),
  },
  indicatorCard: {
    flex: 1,
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(4),
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    textAlign: 'center',
  },
  cardSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(8),
    textAlign: 'center',
    marginTop: verticalScale(2),
    marginBottom: verticalScale(8),
  },
  gaugeContainer: {
    marginVertical: verticalScale(4),
  },
  cardValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    marginTop: verticalScale(4),
  },
}));
