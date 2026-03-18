import React, { memo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { ICurrentSignal } from '../services/signal.types';
import { useTheme } from '../../../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import TrendChart from './TrendChart';
import RingChart from './RingChart';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type CurrentMarketProps = {
  signal: ICurrentSignal;
};

const CurrentMarket = ({ signal }: CurrentMarketProps) => {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const mtpiRight =
    signal?.mtpiValue && signal.mtpiValue > 0 ? Math.abs(signal.mtpiValue) : 0;
  const mtpiLeft =
    signal?.mtpiValue && signal.mtpiValue < 0 ? Math.abs(signal.mtpiValue) : 0;

  const ltpiRight =
    signal?.ltpiValue && signal.ltpiValue > 0 ? Math.abs(signal.ltpiValue) : 0;
  const ltpiLeft =
    signal?.ltpiValue && signal.ltpiValue < 0 ? Math.abs(signal.ltpiValue) : 0;

  return (
    <View style={[styles.card, { backgroundColor: COLORS.cardBg }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('signal.currentMarket')}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: COLORS.error10 }]}>
          <Text style={[styles.statusText, { color: theme.colors.error }]}>
            {signal.currentMarket}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
          {signal.marketTrend}
        </Text>
        <TrendChart amount={signal.trendValue} />
      </View>

      <View style={styles.divider} />

      <View style={styles.indicatorSection}>
        <View style={styles.indicatorHeader}>
          <Text style={[styles.indicatorTitle, { color: theme.colors.onBackground }]}>
            {t('signal.mediumTermProbability')}
          </Text>
          <Text style={[styles.indicatorDesc, { color: COLORS.white40 }]}>
            {signal.mediumTermProbability}
          </Text>
        </View>
        <RingChart
          rightProgress={mtpiRight}
          leftProgress={mtpiLeft}
          label={t('signal.mtpi')}
        />
      </View>

      <View style={styles.indicatorSection}>
        <View style={styles.indicatorHeader}>
          <Text style={[styles.indicatorTitle, { color: theme.colors.onBackground }]}>
            {t('signal.longTermProbability')}
          </Text>
          <Text style={[styles.indicatorDesc, { color: COLORS.white40 }]}>
            {signal.longTermProbability}
          </Text>
        </View>
        <RingChart
          rightProgress={ltpiRight}
          leftProgress={ltpiLeft}
          label={t('signal.ltpi')}
        />
      </View>
    </View>
  );
};

export default memo(CurrentMarket);

const styles = StyleSheet.create({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(32),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
  },
  statusBadge: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(6),
  },
  statusText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white5,
    marginVertical: verticalScale(12),
  },
  section: {
    alignItems: 'center',
    gap: verticalScale(16),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  indicatorSection: {
    alignItems: 'center',
    marginTop: verticalScale(16),
    gap: verticalScale(12),
  },
  indicatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  indicatorTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  indicatorDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
  },
});
