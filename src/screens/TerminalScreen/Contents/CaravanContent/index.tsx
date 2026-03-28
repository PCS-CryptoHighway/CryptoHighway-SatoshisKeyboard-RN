import React, { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCaravanController } from './hooks/useCaravanController';
import CaravanHeader from './components/CaravanHeader';
import CaravanTabBar from './components/CaravanTabBar';
import CaravanItemCard from './components/CaravanItemCard';
import TopUpCard from './components/TopUpCard';
import WatchAdSection from './components/WatchAdSection';
import { COLORS } from '../../../../theme/colors';
import styles from './styles';
import type {
  ICaravanItem,
  ICaravanTopUp,
} from '../../../../services/caravan/caravan.type';
import { Icon } from '../../../../components/Icon';
import { useTerminalStore } from '../../store/terminalStore';

const CaravanContentInner = () => {
  const { t } = useTranslation();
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
    handleAdRewarded,
    handleRefresh,
  } = useCaravanController();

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

  const renderItem = useCallback<ListRenderItem<ICaravanItem | ICaravanTopUp>>(
    ({ item }) =>
      activeTab === 'items' ? (
        <CaravanItemCard
          item={item as ICaravanItem}
          storeProduct={storeProducts[item.googleProductId]}
          isIAPReady={isReady}
          isProcessing={isProcessing}
          onBuy={handleBuyItem}
        />
      ) : (
        <TopUpCard
          topUp={item as ICaravanTopUp}
          storeProduct={storeProducts[item.googleProductId]}
          isIAPReady={isReady}
          isProcessing={isProcessing}
          onBuy={handleBuyItem}
        />
      ),
    [activeTab, storeProducts, isReady, isProcessing, handleBuyItem],
  );

  const renderEmpty = () => {
    if (isCurrentTabLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={COLORS.cyan} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Icon name="box" size={32} color={COLORS.textMutedDark5} />
        <Text style={styles.emptyText}>{t('caravan.empty')}</Text>
      </View>
    );
  };

  const usdListHeader =
    activeTab === 'usd' ? (
      <>
        <WatchAdSection onRewardEarned={handleAdRewarded} />
        {usdTopUps.length > 0 && (
          <Text style={styles.sectionLabel}>{t('caravan.topup.usdLabel')}</Text>
        )}
      </>
    ) : null;

  const currentData =
    activeTab === 'items'
      ? caravanItems
      : activeTab === 'gold'
      ? goldTopUps
      : usdTopUps;

  const keyExtractor = useCallback(
    (item: ICaravanItem | ICaravanTopUp) => item.id,
    [],
  );

  return (
    <View style={styles.screen}>
      <CaravanHeader />

      <View style={styles.tabBarContainer}>
        <CaravanTabBar activeTab={activeTab} onTabChange={handleTabChange} />
      </View>

      {!isReady && (
        <View style={styles.iapNotReadyBanner}>
          <Icon name="warning" size={14} color={COLORS.secondary} />
          <Text style={styles.iapNotReadyText}>{t('caravan.iapNotReady')}</Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={currentData as (ICaravanItem | ICaravanTopUp)[]}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={usdListHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isCurrentTabLoading}
            onRefresh={handleRefresh}
            tintColor={'#FFFFFF'}
            colors={['#FFFFFF']}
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
