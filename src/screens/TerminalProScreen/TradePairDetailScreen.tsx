import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import BackHeader from '../../components/BackHeader';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { kurEtiketi } from '../../sk/para/kurAdi';
import { yumusakParaMi } from '../../sk/para/yumusakPara';
import { verticalScale } from '../../utils/metrics';
import { MainStackParamList } from '../../navigations/types';

import { useTerminalStore } from '../TerminalScreen/store/terminalStore';
import { useMarketSnapshot } from '../../hook/marketplace/marketplace.hook';

import LiveTicker from './components/LiveTicker';
import MarketStatsGrid from './components/MarketStatsGrid';
import OrderBookPro from './components/OrderBookPro';
import DepthChartPro from './components/DepthChartPro';
import DepthSummaryPro from './components/DepthSummaryPro';

import { useStyles as useProStyles } from './styles';

type TradePairDetailRoute = RouteProp<MainStackParamList, 'TradePairDetailScreen'>;

const TradePairDetailScreen: React.FC = () => {
  const route = useRoute<TradePairDetailRoute>();
  const { top } = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { t } = useTranslation();
  const r = useRenk();
  const proStyles = useProStyles();

  const routePair = route.params.pair;
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!selectedPair || selectedPair.id !== routePair.id) {
      setSelectedPair(routePair);
    }
  }, [routePair, selectedPair, setSelectedPair]);

  const activePair = selectedPair?.id === routePair.id ? selectedPair : routePair;

  const { data: snapshot, isLoading, refetch } = useMarketSnapshot(activePair?.id ?? null, {
    refetchInterval: 2000,
  });

  const totalOpenOrders = useMemo(() => {
    const bidOrders = snapshot?.bids?.reduce((sum, b) => sum + b.orderCount, 0) ?? 0;
    const askOrders = snapshot?.asks?.reduce((sum, a) => sum + a.orderCount, 0) ?? 0;
    return bidOrders + askOrders;
  }, [snapshot?.asks, snapshot?.bids]);

  const quoteSymbol = useMemo(() => {
    if (!activePair) return 'USD';
    // Yumuşak para kodu aynen gider (LiveTicker geçitten okur); eşya kotası adıyla.
    return yumusakParaMi(activePair.quoteAsset)
      ? activePair.quoteAsset
      : kurEtiketi(activePair.quoteAsset, activePair.quoteItemName);
  }, [activePair]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  }, [refetch]);

  return (
    <View style={[localStyles.container, { backgroundColor: r('zemin', K.black2), paddingTop: top }]}> 
      <View style={localStyles.headerWrapper}>
        <BackHeader title={t('terminalPro.detailTitle', 'Trade Pair Detail')} onPress={goBack} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={proStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={r('vurgu', K.h8B5CF6)}
            colors={[r('vurgu', K.h8B5CF6)]}
          />
        }
      >
        <LiveTicker
          price={snapshot?.lastPrice ?? activePair?.lastPrice ?? null}
          priceChange24h={snapshot?.priceChange24h ?? activePair?.priceChange24h ?? '0'}
          quoteSymbol={quoteSymbol}
        />

        <MarketStatsGrid
          volume24h={snapshot?.volume24h ?? activePair?.volume24h ?? '0'}
          high24h={snapshot?.high24h ?? null}
          low24h={snapshot?.low24h ?? null}
          bestBid={snapshot?.bestBid ?? null}
          bestAsk={snapshot?.bestAsk ?? null}
          openOrders={totalOpenOrders}
          quoteAsset={activePair?.quoteAsset ?? 'USD'}
          quoteItemName={activePair?.quoteItemName ?? null}
        />

        <OrderBookPro
          bids={snapshot?.bids ?? []}
          asks={snapshot?.asks ?? []}
          isLoading={isLoading}
          quoteAsset={activePair?.quoteAsset ?? 'USD'}
        />

        <DepthChartPro
          bids={snapshot?.bids ?? []}
          asks={snapshot?.asks ?? []}
          quoteAsset={activePair?.quoteAsset ?? 'USD'}
        />

        <DepthSummaryPro
          bids={snapshot?.bids ?? []}
          asks={snapshot?.asks ?? []}
          availableForBuy={snapshot?.availableForBuy ?? 0}
          availableForSale={snapshot?.availableForSale ?? 0}
          quoteAsset={activePair?.quoteAsset ?? 'USD'}
        />

        <View style={{ height: verticalScale(8) }} />
      </ScrollView>
    </View>
  );
};

export default TradePairDetailScreen;

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrapper: {
    paddingHorizontal: 16,
  },
});
