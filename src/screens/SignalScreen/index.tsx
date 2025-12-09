import React, { useRef, useCallback, useMemo, useState, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import TruePositionsCard from './TruePositionsCard';
import RingChart from './RingChart';
import TrendChart from './TrendChart';
import FireButton from './FireButton';
import TradeCard from '../MarketScreen/Trades/TradeCard';

import Cancel from '../../assets/icons/cancel.svg';
import Info from '../../assets/icons/info.svg';

import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useCurrentSignal, useSignalPositions } from '../../hook/signal.hook';
import { useRefreshStore } from '../../store/refreshStore';
import { useLiveTickerBatch } from '../../hook/useLiveTicker';
import { SilkroadTabParamList } from '../../navigations/types';
import { formatUsd } from '../MarketScreen/Trades/TradeList';
import { removeTrailingZeros } from '../../utils/price';

const SignalHeader = memo(
  ({ signal, isLoading }: { signal: any; isLoading: boolean }) => {
    return (
      <View style={{ paddingBottom: verticalScale(20) }}>
        <TruePositionsCard signal={signal} isLoadingSignal={isLoading} />
      </View>
    );
  },
);

const SignalFooter = memo(({ signal, theme }: { signal: any; theme: any }) => {
  const marketTrendLabel = signal?.marketTrend ?? 'NO TREND';
  const currentMarketLabel = signal?.currentMarket ?? 'Current Market';
  const mediumTermLabel =
    signal?.mediumTermProbability ?? 'Medium Term Probability';
  const longTermLabel = signal?.longTermProbability ?? 'Long Term Probability';

  const mtpiRight =
    signal?.mtpiValue && signal.mtpiValue > 0 ? Math.abs(signal.mtpiValue) : 0;
  const mtpiLeft =
    signal?.mtpiValue && signal.mtpiValue < 0 ? Math.abs(signal.mtpiValue) : 0;

  const ltpiRight =
    signal?.ltpiValue && signal.ltpiValue > 0 ? Math.abs(signal.ltpiValue) : 0;
  const ltpiLeft =
    signal?.ltpiValue && signal.ltpiValue < 0 ? Math.abs(signal.ltpiValue) : 0;

  return (
    <View>
      <View
        style={[
          footerStyles.container,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <View style={footerStyles.titleContainer}>
          <Text
            style={[footerStyles.title, { color: theme.colors.onBackground }]}
          >
            {currentMarketLabel}
          </Text>
          <Text
            style={[
              footerStyles.titleDescription,
              { color: theme.colors.error },
            ]}
          >
            {signal?.currentMarket ?? '—'}
          </Text>
          <Cancel style={footerStyles.cancel} color={theme.colors.error} />
          <Info style={footerStyles.info} color={theme.colors.surfaceVariant} />
        </View>
        <View
          style={[
            footerStyles.divider,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
        />

        <Text
          style={[
            footerStyles.chartTitle,
            { color: theme.colors.onBackground },
          ]}
        >
          {marketTrendLabel}
        </Text>

        <TrendChart amount={signal?.trendValue ?? 0} />

        <View style={footerStyles.MTPIContainer}>
          <Text
            style={[
              footerStyles.MTPIValue,
              { color: theme.colors.onBackground },
            ]}
          >
            Medium Term Probability:
          </Text>
          <Text
            style={[
              footerStyles.MTPIValueDescription,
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

        <View style={footerStyles.LTPIContainer}>
          <Text
            style={[
              footerStyles.MTPIValue,
              { color: theme.colors.onBackground },
            ]}
          >
            Long Term Probability:
          </Text>
          <Text
            style={[
              footerStyles.MTPIValueDescription,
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
  );
});

const SignalScreen = () => {
  const { theme } = useTheme();
  const flatListRef = useRef<FlatList>(null);
  const navigation =
    useNavigation<NativeStackNavigationProp<SilkroadTabParamList>>();

  const {
    data: signal,
    refetch: refetchSignal,
    isLoading: isLoadingSignal,
    isFetching: isFetchingSignal,
  } = useCurrentSignal();

  const {
    data: positions,
    isLoading: isLoadingPositions,
    isFetching: isFetchingPositions,
    refetch: refetchPositions,
  } = useSignalPositions();

  const [refreshing, setRefreshing] = useState(false);
  const isQueryLoading =
    isLoadingSignal ||
    isLoadingPositions ||
    isFetchingSignal ||
    isFetchingPositions;

  const handleRefresh = useCallback(async () => {
    if (refreshing || isQueryLoading) return;
    setRefreshing(true);
    try {
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({ offset: 0, animated: true });
      }
      await Promise.all([
        refetchSignal({ cancelRefetch: false }),
        refetchPositions({ cancelRefetch: false }),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, isQueryLoading, refetchSignal, refetchPositions]);

  React.useEffect(() => {
    const { registerRefresh, unregisterRefresh } = useRefreshStore.getState();
    registerRefresh('Signal', handleRefresh);
    return () => {
      unregisterRefresh('Signal');
    };
  }, [handleRefresh]);

  const liveSymbols = useMemo(() => {
    if (!positions || positions.length === 0) return [];
    return positions.map(item => item.symbol);
  }, [positions]);

  const livePrices = useLiveTickerBatch(liveSymbols);

  const positionCards = useMemo(() => {
    if (!positions) return [];

    return positions.map(item => {
      const normalizedSymbol = item.symbol
        ? item.symbol.trim().toUpperCase().endsWith('USDT')
          ? item.symbol.trim().toUpperCase()
          : `${item.symbol.trim().toUpperCase()}USDT`
        : item.symbol;

      const ticker = livePrices[normalizedSymbol];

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
        onPressClose: undefined,
        showActions: false,
        originalItem: item,
      };
    });
  }, [positions, livePrices]);

  const handleCardPress = useCallback(() => {
    navigation.navigate('Game', { screen: 'Market' });
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => (
      <TradeCard {...item} onPress={handleCardPress} />
    ),
    [handleCardPress],
  );

  const renderHeader = useCallback(
    () => (
      <SignalHeader
        signal={signal}
        isLoading={isLoadingSignal || isFetchingSignal}
      />
    ),
    [signal, isLoadingSignal, isFetchingSignal],
  );

  const renderFooter = useCallback(
    () => <SignalFooter signal={signal} theme={theme} />,
    [signal, theme],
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

  const itemSeparator = useCallback(
    () => <View style={{ height: verticalScale(8) }} />,
    [],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />

      <View style={{ flex: 1, paddingHorizontal: horizontalScale(16) }}>
        <FlatList
          ref={flatListRef}
          data={positionCards}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          ItemSeparatorComponent={itemSeparator}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: verticalScale(24) }}
          removeClippedSubviews={true}
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={5}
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

const footerStyles = StyleSheet.create({
  container: {
    marginTop: verticalScale(16),
    alignItems: 'center',
    borderRadius: moderateScale(12),
    paddingBottom: verticalScale(16),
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
