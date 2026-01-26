/**
 * ProScreen
 * Jupiter-inspired professional trading terminal
 * 
 * Features:
 * - Real-time price ticker with animations
 * - Order book visualization with depth bars
 * - Market statistics grid
 * - Depth chart visualization
 * - Market depth summary cards
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useTerminalStore } from '../TerminalScreenV2/store/terminalStore';
import {
  useMarketSnapshot,
  useTradePairs,
} from '../../hook/marketplace/marketplace.hook';

// Components
import PairHeaderPro from './components/PairHeaderPro';
import LiveTicker from './components/LiveTicker';
import MarketStatsGrid from './components/MarketStatsGrid';
import OrderBookPro from './components/OrderBookPro';
import DepthChartPro from './components/DepthChartPro';
import DepthSummaryPro from './components/DepthSummaryPro';
import PairSelectorModalPro from './components/PairSelectorModalPro';

// Styles
import { styles, PRO_COLORS } from './styles';

// Icons
const ChartIcon = () => (
  <Svg width={48} height={48} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 3V21H21"
      stroke={PRO_COLORS.textMuted}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M7 14L11 10L15 14L21 8"
      stroke={PRO_COLORS.accentPurple}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ProScreen: React.FC = () => {
  const [isPairModalVisible, setIsPairModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Terminal store
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);

  // Data hooks
  const { data: snapshot, isLoading, refetch } = useMarketSnapshot(
    selectedPair?.id ?? null,
    {
      refetchInterval: 2000, // 2 second polling for live updates
    },
  );

  const { data: pairs } = useTradePairs();

  // Calculate total open orders
  const totalOpenOrders = useMemo(() => {
    const bidOrders = snapshot?.bids?.reduce((sum, b) => sum + b.orderCount, 0) ?? 0;
    const askOrders = snapshot?.asks?.reduce((sum, a) => sum + a.orderCount, 0) ?? 0;
    return bidOrders + askOrders;
  }, [snapshot?.bids, snapshot?.asks]);

  // Quote symbol helper
  const quoteSymbol = useMemo(() => {
    if (!selectedPair) return 'USD';
    return selectedPair.quoteAsset === 'USD' ? 'USD' : selectedPair.quoteItemName ?? '';
  }, [selectedPair]);

  // Handlers
  const handleOpenModal = useCallback(() => {
    setIsPairModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsPairModalVisible(false);
  }, []);

  const handleSelectPair = useCallback((pair: typeof selectedPair) => {
    setSelectedPair(pair);
    setIsPairModalVisible(false);
  }, [setSelectedPair]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  }, [refetch]);

  // Render empty state
  const renderEmptyState = () => (
    <Animated.View 
      entering={FadeInUp.duration(400)}
      style={styles.emptyContainer}
    >
      <View style={styles.emptyIcon}>
        <ChartIcon />
      </View>
      <Text style={styles.emptyTitle}>Select a Trading Pair</Text>
      <Text style={styles.emptySubtitle}>
        Choose a pair to view real-time order book, market depth, and trading statistics
      </Text>
      <Pressable style={styles.emptyButton} onPress={handleOpenModal}>
        <ChartIcon />
        <Text style={styles.emptyButtonText}>Browse Pairs</Text>
      </Pressable>
    </Animated.View>
  );

  // Render main content
  const renderContent = () => (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={PRO_COLORS.accentPurple}
          colors={[PRO_COLORS.accentPurple]}
        />
      }
    >
      {/* Live Price Ticker */}
      <LiveTicker
        price={snapshot?.lastPrice ?? selectedPair?.lastPrice ?? null}
        priceChange24h={snapshot?.priceChange24h ?? selectedPair?.priceChange24h ?? '0'}
        quoteSymbol={quoteSymbol}
      />

      {/* Market Stats Grid */}
      <MarketStatsGrid
        volume24h={snapshot?.volume24h ?? selectedPair?.volume24h ?? '0'}
        high24h={snapshot?.high24h ?? null}
        low24h={snapshot?.low24h ?? null}
        bestBid={snapshot?.bestBid ?? null}
        bestAsk={snapshot?.bestAsk ?? null}
        openOrders={totalOpenOrders}
        quoteAsset={selectedPair?.quoteAsset ?? 'USD'}
        quoteItemName={selectedPair?.quoteItemName ?? null}
      />

      {/* Order Book */}
      <OrderBookPro
        bids={snapshot?.bids ?? []}
        asks={snapshot?.asks ?? []}
        isLoading={isLoading}
      />

      {/* Depth Chart */}
      <DepthChartPro
        bids={snapshot?.bids ?? []}
        asks={snapshot?.asks ?? []}
      />

      {/* Depth Summary Cards */}
      <DepthSummaryPro
        bids={snapshot?.bids ?? []}
        asks={snapshot?.asks ?? []}
        availableForBuy={snapshot?.availableForBuy ?? 0}
        availableForSale={snapshot?.availableForSale ?? 0}
      />
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Pair Header */}
      <PairHeaderPro pair={selectedPair} onPress={handleOpenModal} />

      {/* Main Content or Empty State */}
      {selectedPair ? renderContent() : renderEmptyState()}

      {/* Pair Selector Modal */}
      <PairSelectorModalPro
        visible={isPairModalVisible}
        onClose={handleCloseModal}
        pairs={pairs ?? []}
        selectedPairId={selectedPair?.id}
        onSelectPair={handleSelectPair}
      />
    </View>
  );
};

export default ProScreen;
