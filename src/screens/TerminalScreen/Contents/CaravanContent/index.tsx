import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  View,
} from 'react-native';
import { Text } from '../../../../sk/harf/Metin';
import { useTranslation } from 'react-i18next';
import { useCaravanController } from './hooks/useCaravanController';
import CaravanTabBar from './components/CaravanTabBar';
import CaravanGridCard from './components/CaravanGridCard';
import MarketListFilterBar from './components/MarketListFilterBar';
import MarketItemCard from './components/MarketItemCard';
import WatchAdSection from './components/WatchAdSection';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { yumusakParaMi } from '../../../../sk/para/yumusakPara';
import useStyles from './styles';
import type {
  ICaravanItem,
  ICaravanTopUp,
} from '../../../../services/caravan/caravan.type';
import type { ITradePair } from '../../../../services/marketplace/marketplace.types';
import type { MarketCategory, SortOrder } from './components/MarketListFilterBar';
import { Icon } from '../../../../components/Icon';
import { useTerminalStore } from '../../store/terminalStore';
import { useTradePairs } from '../../../../hook/marketplace/marketplace.hook';

const GOLD_BASE_NAME = 'GOLD';
const MAX_CARDS = 3;

const CaravanContentInner = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const {
    activeTab,
    handleTabChange,
    caravanItems,
    goldTopUps,
    usdTopUps,
    storeProducts,
    isReady,
    isProcessing,
    isCurrentTabLoading,
    handleBuyItem,
    adPlacements,
    handleAdRewarded,
    handleRefresh,
  } = useCaravanController();

  // Market list state
  const [marketCategory, setMarketCategory] = useState<MarketCategory>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: tradePairs, isLoading: isPairsLoading } = useTradePairs();

  const flatListRef = useRef<FlatList>(null);
  const scrollToTopTrigger = useTerminalStore(s => s.scrollToTopTrigger);
  const scrollOffsetRef = useRef(0);
  const isFirstMount = useRef(true);

  const handleScroll = useCallback((event: any) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (scrollToTopTrigger === 0) return;

    if (scrollOffsetRef.current <= 5) {
      handleRefresh();
    } else {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
  }, [scrollToTopTrigger, handleRefresh]);

  // Top-up cards data
  const tabCurrency = activeTab === 'gold' ? 'GOLD' : activeTab === 'usd' ? 'USD' : 'ITEM';

  const currentData =
    activeTab === 'items'
      ? caravanItems
      : activeTab === 'gold'
      ? goldTopUps
      : usdTopUps;

  // Filtered & sorted market pairs
  const filteredPairs = useMemo(() => {
    if (!tradePairs) return [];

    let pairs = [...tradePairs];

    // Category filter
    if (marketCategory === 'lfa') {
      pairs = pairs.filter(
        p => p.baseItemName.toUpperCase() !== GOLD_BASE_NAME,
      );
    }
    // 'all' = GOLD + LFA items = everything

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      pairs = pairs.filter(p => p.baseItemName.toLowerCase().includes(q));
    }

    // Sort by price
    pairs.sort((a, b) => {
      const priceA = parseFloat(a.lastPrice ?? '0');
      const priceB = parseFloat(b.lastPrice ?? '0');
      return sortOrder === 'asc' ? priceA - priceB : priceB - priceA;
    });

    return pairs;
  }, [tradePairs, marketCategory, sortOrder, searchQuery]);

  const handleSortToggle = useCallback(() => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
  }, []);

  const handleCategoryChange = useCallback((cat: MarketCategory) => {
    setMarketCategory(cat);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Render top-up card
  const renderGridCard = useCallback(
    (item: ICaravanItem | ICaravanTopUp, index: number) => (
      <CaravanGridCard
        key={item.id}
        item={item}
        storeProduct={storeProducts[item.googleProductId]}
        isIAPReady={isReady}
        isProcessing={isProcessing}
        onBuy={handleBuyItem}
        currency={tabCurrency}
      />
    ),
    [storeProducts, isReady, isProcessing, handleBuyItem, tabCurrency],
  );

  // Handle market item press → switch to Item tab + select pair
  const setActiveModule = useTerminalStore(s => s.setActiveModule);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);

  const handleMarketItemPress = useCallback(
    (pair: ITradePair) => {
      setSelectedPair(pair);
      setActiveModule('item');
    },
    [setSelectedPair, setActiveModule],
  );

  // Render market item
  const renderMarketItem = useCallback<ListRenderItem<ITradePair>>(
    ({ item }) => <MarketItemCard pair={item} onPress={handleMarketItemPress} />,
    [handleMarketItemPress],
  );

  const marketKeyExtractor = useCallback((item: ITradePair) => item.id, []);

  // List header = top-up cards + filter bar
  const listHeader = useMemo(() => {
    const cards = currentData as (ICaravanItem | ICaravanTopUp)[];

    return (
      <View>
        {/* IAP Banner */}
        {!isReady && (
          <View style={styles.iapNotReadyBanner}>
            <Icon name="warning" size={14} color={r('amber', K.secondary)} />
            <Text style={styles.iapNotReadyText}>{t('caravan.iapNotReady')}</Text>
          </View>
        )}

        {/* USD tab: Watch Ad */}
        {activeTab === 'usd' && (
          <WatchAdSection placements={adPlacements} onRewardEarned={handleAdRewarded} />
        )}

        {/* Top-up Cards — centered */}
        {isCurrentTabLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={r('vurgu', K.cyan)} />
          </View>
        ) : cards.length > 0 ? (
          <View style={styles.cardsRow}>
            {cards.slice(0, MAX_CARDS).map((item, index) => renderGridCard(item, index))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="box" size={24} color={r('solukIkincil', K.textMutedDark5)} />
            <Text style={styles.emptyText}>{t('caravan.empty')}</Text>
          </View>
        )}

        {/* Market Filter Bar */}
        <View style={styles.filterSection}>
          <MarketListFilterBar
            category={marketCategory}
            sortOrder={sortOrder}
            searchQuery={searchQuery}
            onCategoryChange={handleCategoryChange}
            onSortToggle={handleSortToggle}
            onSearchChange={handleSearchChange}
          />
        </View>
      </View>
    );
  }, [
    isReady,
    activeTab,
    isCurrentTabLoading,
    currentData,
    marketCategory,
    sortOrder,
    searchQuery,
    renderGridCard,
    adPlacements,
    handleAdRewarded,
    handleCategoryChange,
    handleSortToggle,
    handleSearchChange,
    t,
    r,
    styles,
  ]);

  const renderMarketEmpty = useCallback(() => {
    if (isPairsLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={r('vurgu', K.cyan)} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Icon name="box" size={24} color={r('solukIkincil', K.textMutedDark5)} />
        <Text style={styles.emptyText}>{t('item.empty.title')}</Text>
      </View>
    );
  }, [isPairsLoading, r, styles, t]);

  // Get USD icon from API (same as Item tab)
  const usdIconUrl = useMemo(() => {
    const usdPair = tradePairs?.find(p => yumusakParaMi(p.quoteAsset));
    return usdPair?.quoteItemImageUrl ?? null;
  }, [tradePairs]);

  return (
    <View style={styles.screen}>
      {/* Tab Bar */}
      <View style={styles.tabBarContainer}>
        <CaravanTabBar activeTab={activeTab} onTabChange={handleTabChange} usdIconUrl={usdIconUrl} />
      </View>

      {/* Main list: header (cards + filter) + market items */}
      <FlatList
        ref={flatListRef}
        data={filteredPairs}
        keyExtractor={marketKeyExtractor}
        renderItem={renderMarketItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={renderMarketEmpty}
        contentContainerStyle={styles.marketListContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isCurrentTabLoading}
            onRefresh={handleRefresh}
            tintColor={r('metin', K.white)}
            colors={[r('metin', K.white)]}
            progressBackgroundColor={'transparent'}
          />
        }
        onScroll={handleScroll}
        scrollEventThrottle={16}
      />
    </View>
  );
};

export default React.memo(CaravanContentInner);
