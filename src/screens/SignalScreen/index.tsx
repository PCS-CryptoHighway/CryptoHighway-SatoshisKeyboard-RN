import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { View, Text, StyleSheet } from 'react-native';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import TruePositionsCard from './TruePositionsCard';
import RingChart from './RingChart';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import TrendChart from './TrendChart';
import Cancel from '../../assets/icons/cancel.svg';
import Info from '../../assets/icons/info.svg';
import React, { useRef } from 'react';
import { useCurrentSignal } from '../../hook/signal.hook';
import { useScreenRefresh } from '../../store/refreshStore';
import TradeList, { TradeListHandle } from '../MarketScreen/Trades/TradeList';
import { useNavigation } from '@react-navigation/native';
import { SilkroadTabParamList } from '../../navigations/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import FireButton from './FireButton';
const SignalScreen = () => {
  const { theme } = useTheme();
  const listRef = useRef<TradeListHandle | null>(null);
  const { data: signal } = useCurrentSignal();
  const navigation =
    useNavigation<NativeStackNavigationProp<SilkroadTabParamList>>();

  // Sayfa yenileme için hook - scroll to top + data refresh
  useScreenRefresh('Signal', listRef);

  const marketTrendLabel = signal?.marketTrend ?? 'NO TREND';
  const currentMarketLabel = signal?.currentMarket ?? 'Current Market';
  const mediumTermLabel =
    signal?.mediumTermProbability ?? 'Medium Term Probability';
  const longTermLabel = signal?.longTermProbability ?? 'Long Term Probability';

  // MTPI için progress (pozitif → right, negatif → left)
  const mtpiRight =
    signal?.mtpiValue && signal.mtpiValue > 0 ? Math.abs(signal.mtpiValue) : 0;
  const mtpiLeft =
    signal?.mtpiValue && signal.mtpiValue < 0 ? Math.abs(signal.mtpiValue) : 0;

  // LTPI için progress (pozitif → right, negatif → left)
  const ltpiRight =
    signal?.ltpiValue && signal.ltpiValue > 0 ? Math.abs(signal.ltpiValue) : 0;
  const ltpiLeft =
    signal?.ltpiValue && signal.ltpiValue < 0 ? Math.abs(signal.ltpiValue) : 0;

  const handleFireAction = () => {
    console.log('YANDI! Action tetiklendi.');
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />

      <View style={{ flex: 1, paddingHorizontal: horizontalScale(16) }}>
        <TradeList
          ref={listRef}
          filter="positions"
          enableButtons={false}
          onPress={() => {
            navigation.navigate('Game', {
              screen: 'Market',
            });
          }}
          ListHeaderComponent={
            <View style={{ paddingBottom: verticalScale(20) }}>
              <TruePositionsCard />

              <View
                style={[
                  currentMarket.container,
                  { backgroundColor: theme.colors.surface },
                ]}
              >
                <View style={currentMarket.titleContainer}>
                  <Text
                    style={[
                      currentMarket.title,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    {currentMarketLabel}
                  </Text>
                  <Text
                    style={[
                      currentMarket.titleDescription,
                      { color: theme.colors.error },
                    ]}
                  >
                    {signal?.currentMarket ?? '—'}
                  </Text>
                  <Cancel
                    style={currentMarket.cancel}
                    color={theme.colors.error}
                  />
                  <Info
                    style={currentMarket.info}
                    color={theme.colors.surfaceVariant}
                  />
                </View>
                <View
                  style={[
                    currentMarket.divider,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                />

                <Text
                  style={[
                    currentMarket.chartTitle,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  {marketTrendLabel}
                </Text>
                <TrendChart amount={signal?.trendValue ?? 0} />
                <View style={currentMarket.MTPIContainer}>
                  <Text
                    style={[
                      currentMarket.MTPIValue,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    Medium Term Probability:
                  </Text>
                  <Text
                    style={[
                      currentMarket.MTPIValueDescription,
                      { color: theme.colors.text.muted2 },
                    ]}
                  >
                    {mediumTermLabel}
                  </Text>
                </View>
                <RingChart
                  rightProgress={mtpiRight}
                  leftProgress={mtpiLeft}
                  label="MTPI"
                />

                <View style={currentMarket.LTPIContainer}>
                  <Text
                    style={[
                      currentMarket.MTPIValue,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    Long Term Probability:
                  </Text>
                  <Text
                    style={[
                      currentMarket.MTPIValueDescription,
                      { color: theme.colors.text.muted2 },
                    ]}
                  >
                    {longTermLabel}
                  </Text>
                </View>
                <RingChart
                  rightProgress={ltpiRight}
                  leftProgress={ltpiLeft}
                  label="LTPI"
                />
              </View>
            </View>
          }
        />
      </View>

      <View style={styles.floatingButtonContainer}>
        <FireButton
          onAction={handleFireAction}
          color={theme.colors.secondary}
        />
      </View>
    </View>
  );
};

export default SignalScreen;

const currentMarket = StyleSheet.create({
  container: {
    marginTop: verticalScale(56),
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(10),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  titleDescription: {
    fontFamily: 'DMSans-Regular',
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
  chartContainer: {},
  chartTitle: {
    fontFamily: 'DMSans-Bold',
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
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
  },
  MTPIValueDescription: {
    fontFamily: 'DMSans-Regular',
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
