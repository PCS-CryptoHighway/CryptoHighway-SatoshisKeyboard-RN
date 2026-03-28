import React, { memo, useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { ICurrentSignal } from '../../services/signal/signal.types';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import TrendChart from './TrendChart';
import RingChart from './RingChart';
import MacroEnvironmentBar from './MacroEnvironmentBar';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

type CurrentMarketProps = {
  signal: ICurrentSignal;
};

const CurrentMarket = memo(({ signal }: CurrentMarketProps) => {
  const { theme } = useTheme();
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
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      {/* ── Top Section: Current Market = {marketTrend} + Slider ── */}
      <View style={styles.topSection}>
        <View style={styles.titleRow}>
          <Text style={[styles.titleLabel, { color: theme.colors.onBackground }]}>
            Current Market
          </Text>
          <Text style={[styles.titleEquals, { color: theme.colors.text.muted2 }]}>
            {' = '}
          </Text>
          <Text
            style={[
              styles.titleValue,
              {
                color:
                  (signal?.trendValue ?? 0) >= 0
                    ? theme.colors.primary
                    : theme.colors.error,
              },
            ]}
          >
            {signal.marketTrend}
          </Text>
        </View>

        <TrendChart amount={signal.trendValue} />
      </View>

      <View
        style={[
          styles.divider,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
      />

      {/* ── Bottom Section: 3 Cards Row ── */}
      <View style={styles.cardsRow}>
        {/* Card 1: Medium MTPI */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.colors.surfaceVariant + '40' },
          ]}
        >
          <Text
            style={[styles.cardTitle, { color: theme.colors.onBackground }]}
          >
            Medium
          </Text>
          <Text style={[styles.cardSubtitle, { color: theme.colors.text.muted2 }]}>
            {t('signal.mediumTermProbability')}
          </Text>

          <View style={styles.gaugeContainer}>
            <RingChart
              rightProgress={mtpiValues.right}
              leftProgress={mtpiValues.left}
              label={t('signal.mtpi')}
            />
          </View>

          <Text
            style={[
              styles.cardValue,
              { color: isMtpiPositive ? theme.colors.primary : theme.colors.error },
            ]}
          >
            {mtpiDisplayValue}
          </Text>
        </View>

        {/* Card 2: Long LTPI */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.colors.surfaceVariant + '40' },
          ]}
        >
          <Text
            style={[styles.cardTitle, { color: theme.colors.onBackground }]}
          >
            Long
          </Text>
          <Text style={[styles.cardSubtitle, { color: theme.colors.text.muted2 }]}>
            {t('signal.longTermProbability')}
          </Text>

          <View style={styles.gaugeContainer}>
            <RingChart
              rightProgress={ltpiValues.right}
              leftProgress={ltpiValues.left}
              label={t('signal.ltpi')}
            />
          </View>

          <Text
            style={[
              styles.cardValue,
              { color: isLtpiPositive ? theme.colors.primary : theme.colors.error },
            ]}
          >
            {ltpiDisplayValue}
          </Text>
        </View>

        {/* Card 3: Macro Environment */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.colors.surfaceVariant + '40' },
          ]}
        >
          <MacroEnvironmentBar
            value={signal.trendValue}
            label={'Macro\nEnvironment'}
          />
        </View>
      </View>
    </View>
  );
});

export default CurrentMarket;

const styles = StyleSheet.create({
  container: {
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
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
    width: '100%',
    height: 1,
    marginVertical: verticalScale(12),
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  card: {
    flex: 1,
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(6),
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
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
});
