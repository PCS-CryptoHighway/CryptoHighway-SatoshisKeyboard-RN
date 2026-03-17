import { StyleSheet, View, Text } from 'react-native';
import { ICurrentSignal } from '../../../../../services/signal/signal.types';
import { useTheme } from '../../../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import Cancel from '../../../../../assets/icons/cancel.svg';
import Info from '../../../../../assets/icons/info.svg';
import TrendChart from './TrendChart';
import RingChart from './RingChart';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';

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
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.titleContainer}>
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>
          {t('signal.currentMarket')}
        </Text>
        <Text style={[styles.titleDescription, { color: theme.colors.error }]}>
          {signal.currentMarket}
        </Text>
        <Cancel style={styles.cancel} color={theme.colors.error} />
        <Info style={styles.info} color={theme.colors.surfaceVariant} />
      </View>
      <View
        style={[
          styles.divider,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
      />
      <Text style={[styles.chartTitle, { color: theme.colors.onBackground }]}>
        {signal.marketTrend}
      </Text>

      <TrendChart amount={signal.trendValue} />

      <View style={styles.MTPIContainer}>
        <Text style={[styles.MTPIValue, { color: theme.colors.onBackground }]}>
          {t('signal.mediumTermProbability')}
        </Text>
        <Text
          style={[
            styles.MTPIValueDescription,
            { color: theme.colors.text.muted2 },
          ]}
        >
          {signal.mediumTermProbability}
        </Text>
      </View>

      <RingChart
        rightProgress={mtpiRight}
        leftProgress={mtpiLeft}
        label={t('signal.mtpi')}
      />
      <View style={styles.LTPIContainer}>
        <Text style={[styles.MTPIValue, { color: theme.colors.onBackground }]}>
          {t('signal.longTermProbability')}
        </Text>
        <Text
          style={[
            styles.MTPIValueDescription,
            { color: theme.colors.text.muted2 },
          ]}
        >
          {signal.longTermProbability}
        </Text>
      </View>
      <RingChart
        rightProgress={ltpiRight}
        leftProgress={ltpiLeft}
        label={t('signal.ltpi')}
      />
    </View>
  );
};

export default CurrentMarket;

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(16),
    alignItems: 'center',
    borderRadius: moderateScale(2),
    paddingBottom: verticalScale(16),
    marginBottom: verticalScale(32),
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(10),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  titleDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(16),
  },
  cancel: {
    marginLeft: horizontalScale(4),
  },
  info: {
    marginLeft: horizontalScale(27),
    width: moderateScale(24),
    height: moderateScale(24),
  },
  divider: {
    width: '100%',
    height: 1,
    marginTop: verticalScale(10),
  },
  chartTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    marginTop: verticalScale(20),
    marginBottom: verticalScale(24),
  },
  MTPIContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(54),
    marginBottom: verticalScale(24),
  },
  MTPIValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  MTPIValueDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(8),
  },
  LTPIContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(40),
    marginBottom: verticalScale(24),
  },
});
