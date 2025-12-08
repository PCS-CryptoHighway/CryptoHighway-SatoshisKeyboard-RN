import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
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
import React, { useRef, useCallback, useMemo } from 'react';
import { useCurrentSignal, useSignalPositions } from '../../hook/signal.hook';
import { useRefreshStore } from '../../store/refreshStore';
import { useNavigation } from '@react-navigation/native';
import { SilkroadTabParamList } from '../../navigations/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import FireButton from './FireButton';
import TradeCard from '../MarketScreen/Trades/TradeCard';
import { IPosition } from '../../services/market/market.types';
import { useLiveTickerBatch } from '../../hook/useLiveTicker';
import { formatUsd } from '../MarketScreen/Trades/TradeList';
import { removeTrailingZeros } from '../../utils/price';

const SignalScreen = () => {
  const { theme } = useTheme();
  const flatListRef = useRef<FlatList>(null);
  const {
    data: signal,
    refetch: refetchSignal,
    isFetching: isFetchingSignal,
  } = useCurrentSignal();
  const {
    data: positions,
    isLoading: isLoadingPositions,
    isFetching: isFetchingPositions,
    refetch: refetchPositions,
  } = useSignalPositions();
  const navigation =
    useNavigation<NativeStackNavigationProp<SilkroadTabParamList>>();

  // Custom refresh handler - scroll to top + data refresh
  const handleRefresh = useCallback(async () => {
    // 1. Scroll to top
    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }

    // 2. React-query verilerini yenile
    await Promise.all([refetchSignal(), refetchPositions()]);
  }, [refetchSignal, refetchPositions]);

  // RefreshStore'a custom handler'ı kaydet
  React.useEffect(() => {
    const { registerRefresh, unregisterRefresh } = useRefreshStore.getState();
    registerRefresh('Signal', handleRefresh);
    return () => {
      unregisterRefresh('Signal');
    };
  }, [handleRefresh]);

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

  // Live prices için symbol'leri hazırla
  const liveSymbols = useMemo(() => {
    if (!positions || positions.length === 0) return [];
    return positions.map(item => item.symbol);
  }, [positions]);

  const livePrices = useLiveTickerBatch(liveSymbols);

  // Position'ı TradeCard'a map et
  const mapPositionToCard = useCallback(
    (item: IPosition) => {
      // Symbol'ü normalize et (USDT ekle)
      const normalizedSymbol = item.symbol
        ? item.symbol.trim().toUpperCase().endsWith('USDT')
          ? item.symbol.trim().toUpperCase()
          : `${item.symbol.trim().toUpperCase()}USDT`
        : item.symbol;
      const ticker = livePrices[normalizedSymbol];
      // Binance'den gelen orijinal string formatını kullan, gereksiz sıfırları temizle
      const currentPrice =
        ticker &&
        !ticker.isFallback &&
        ticker.priceString &&
        ticker.priceString.trim() !== ''
          ? formatUsd(removeTrailingZeros(ticker.priceString))
          : undefined;

      let pnlPercent: number | undefined = undefined;
      if (item.pnlUsd && item.marginUsd) {
        const pnl = parseFloat(item.pnlUsd.replace(/[^0-9.-]/g, ''));
        const margin = parseFloat(item.marginUsd.replace(/[^0-9.-]/g, ''));
        if (!isNaN(pnl) && !isNaN(margin) && margin !== 0) {
          pnlPercent = (pnl / margin) * 100;
        }
      }

      return {
        id: item.id,
        variant: 'POSITION' as const,
        symbol: item.symbol,
        leverage: item.leverage,
        side: item.side,
        size: formatUsd(item.sizeUsd),
        marginUsd: formatUsd(item.marginUsd),
        entryPrice: formatUsd(item.entryPrice),
        currentPrice: currentPrice,
        pnlUsd: formatUsd(item.pnlUsd),
        pnlPercent,
        liqPrice: item.liquidationPrice
          ? formatUsd(item.liquidationPrice)
          : currentPrice,
        onPressClose: undefined, // enableButtons false olduğu için
        showActions: false,
        onPress: () => {
          navigation.navigate('Game', {
            screen: 'Market',
          });
        },
      };
    },
    [livePrices, navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: IPosition }) => {
      return <TradeCard {...mapPositionToCard(item)} />;
    },
    [mapPositionToCard],
  );

  const renderEmpty = useCallback(() => {
    if (isLoadingPositions) {
      return (
        <View style={emptyStyles.container}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      );
    }
    return (
      <View style={emptyStyles.container}>
        <Text style={[emptyStyles.title, { color: theme.colors.onBackground }]}>
          No Signal Positions
        </Text>
        <Text
          style={[emptyStyles.description, { color: theme.colors.text.muted2 }]}
        >
          You don't have any signal positions yet.
        </Text>
      </View>
    );
  }, [isLoadingPositions, theme.colors]);

  const handleFireAction = () => {
    console.log('YANDI! Action tetiklendi.');
  };

  const ListHeaderComponent = useCallback(
    () => (
      <View style={{ paddingBottom: verticalScale(20) }}>
        <TruePositionsCard />
      </View>
    ),
    [],
  );

  const ListFooterComponent = useCallback(
    () => (
      <View>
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
            <Cancel style={currentMarket.cancel} color={theme.colors.error} />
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
    ),
    [
      theme.colors,
      currentMarketLabel,
      signal?.currentMarket,
      marketTrendLabel,
      signal?.trendValue,
      mediumTermLabel,
      mtpiRight,
      mtpiLeft,
      longTermLabel,
      ltpiRight,
      ltpiLeft,
    ],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />

      <View style={{ flex: 1, paddingHorizontal: horizontalScale(16) }}>
        <FlatList
          ref={flatListRef}
          data={positions || []}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          onRefresh={handleRefresh}
          refreshing={isFetchingSignal || isFetchingPositions}
          ListHeaderComponent={ListHeaderComponent}
          ListFooterComponent={ListFooterComponent}
          ListEmptyComponent={renderEmpty}
          ItemSeparatorComponent={() => (
            <View style={{ height: verticalScale(8) }} />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: verticalScale(24) }}
          scrollEnabled={true}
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
    marginTop: verticalScale(16),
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

const emptyStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(60),
    paddingHorizontal: horizontalScale(32),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
});
