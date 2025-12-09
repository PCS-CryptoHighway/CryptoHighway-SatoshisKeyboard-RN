import React, { useRef, useCallback, useMemo, useState, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  ListRenderItem,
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

import { BaseTradeCard } from '../MarketScreen/Trades/BaseTradeCard';
import { PositionBody } from '../MarketScreen/Trades/PositionBody';
import PnLTag from '../../components/PnLTag';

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
import { IPosition } from '../../services/market/market.types'; // IPosition buradan geliyor

// UI için hazırlanmış veri tipi
type PreparedSignalPosition = {
  id: string;
  symbol: string;
  leverage: number;
  side: 'LONG' | 'SHORT'; // Side enum'ı genelde string gelir, projendeki Side tipine göre ayarla

  // Formatlanmış stringler
  sizeFormatted: string;
  marginFormatted: string;
  entryPriceFormatted: string;
  currentPriceFormatted: string;
  liqPriceFormatted: string;

  // PnL verileri
  pnlUsdRaw: string; // Rengi belirlemek için ham hali lazım olabilir (- işareti kontrolü)
  pnlUsdFormatted: string;
  pnlPercent: number;
  pnlIsNegative: boolean;

  harvested: boolean;
};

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
  // ... (Footer kodları aynı kalacak, sadece yer kaplamasın diye kısalttım) ...
  // Buradaki kodlarda değişiklik yok
  const currentMarketLabel = signal?.currentMarket ?? 'Current Market';
  // ...
  return (
    <View>
      {/* ... Footer content ... */}
      {/* Önceki kodundaki SignalFooter içeriği buraya gelecek */}
      <View
        style={[
          footerStyles.container,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        {/* ... */}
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

  // positions: IPosition[] olarak geliyor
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
    return positions.map((item: IPosition) => item.symbol);
  }, [positions]);

  const livePrices = useLiveTickerBatch(liveSymbols);

  // Veriyi IPosition'dan PreparedSignalPosition'a dönüştürüyoruz
  const preparedPositions: PreparedSignalPosition[] = useMemo(() => {
    if (!positions) return [];

    return positions.map((item: IPosition) => {
      const normalizedSymbol = item.symbol
        ? item.symbol.trim().toUpperCase().endsWith('USDT')
          ? item.symbol.trim().toUpperCase()
          : `${item.symbol.trim().toUpperCase()}USDT`
        : item.symbol;

      const ticker = livePrices[normalizedSymbol];

      const currentPriceRaw =
        ticker &&
        !ticker.isFallback &&
        ticker.priceString &&
        ticker.priceString.trim() !== ''
          ? removeTrailingZeros(ticker.priceString)
          : undefined;

      // PnL Percentage Calculation
      let pnlPercent = 0;
      if (item.pnlUsd && item.marginUsd) {
        const pnl = parseFloat(item.pnlUsd.replace(/[^0-9.-]/g, ''));
        const margin = parseFloat(item.marginUsd.replace(/[^0-9.-]/g, ''));
        if (!isNaN(pnl) && !isNaN(margin) && margin !== 0) {
          pnlPercent = (pnl / margin) * 100;
        }
      }

      // Safe Formatting
      const entryPriceFmt = formatUsd(item.entryPrice) || '';
      const currentPriceFmt = formatUsd(currentPriceRaw) || entryPriceFmt; // Ticker yoksa entry göster

      return {
        id: item.id,
        symbol: item.symbol,
        leverage: item.leverage,
        side: item.side as 'LONG' | 'SHORT', // Enum cast

        sizeFormatted: formatUsd(item.sizeUsd) || '',
        marginFormatted: formatUsd(item.marginUsd) || '',
        entryPriceFormatted: entryPriceFmt,
        currentPriceFormatted: currentPriceFmt,
        liqPriceFormatted: item.liquidationPrice
          ? formatUsd(item.liquidationPrice) || ''
          : currentPriceFmt,

        pnlUsdRaw: item.pnlUsd,
        pnlUsdFormatted: formatUsd(item.pnlUsd) || '',
        pnlPercent,
        pnlIsNegative: (item.pnlUsd || '').includes('-'),

        harvested: !!item.actioned,
      };
    });
  }, [positions, livePrices]);

  const handleCardPress = useCallback(() => {
    navigation.navigate('Game', { screen: 'Market' });
  }, [navigation]);

  // renderItem artık tip güvenli
  const renderItem: ListRenderItem<PreparedSignalPosition> = useCallback(
    ({ item }) => {
      const pnlColor = item.pnlIsNegative
        ? theme.colors.error
        : theme.colors.primary;

      return (
        <BaseTradeCard
          symbol={item.symbol}
          leverage={item.leverage}
          side={item.side}
          onPress={handleCardPress}
          headerRightComponent={
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
            >
              <Text
                style={{
                  color: pnlColor,
                  fontSize: moderateScale(12),
                  fontFamily: 'DMSans-Medium',
                }}
              >
                {item.pnlUsdFormatted}
              </Text>
              <PnLTag value={item.pnlPercent} suffix="%" />
            </View>
          }
          bodyComponent={
            <PositionBody
              size={item.sizeFormatted}
              marginUsd={item.marginFormatted}
              entryPrice={item.entryPriceFormatted}
              currentPrice={item.currentPriceFormatted}
              liqudationPrice={item.liqPriceFormatted}
              harvested={item.harvested}
            />
          }
        />
      );
    },
    [handleCardPress, theme.colors],
  );

  // ... (Header, Footer, Empty, handleFireAction kısımları aynı) ...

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
          data={preparedPositions} // IPosition[] yerine PreparedSignalPosition[]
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
  // ... (Mevcut stiller aynen kalacak)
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
