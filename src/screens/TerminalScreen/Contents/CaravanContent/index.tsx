import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { IAPProvider } from '../../../../providers/IAPProvider';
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

  const renderCaravanItem = useCallback<ListRenderItem<ICaravanItem>>(
    ({ item }) => (
      <CaravanItemCard
        item={item}
        storeProduct={storeProducts[item.googleProductId]}
        isIAPReady={isReady}
        isProcessing={isProcessing}
        onBuy={handleBuyItem}
      />
    ),
    [storeProducts, isReady, isProcessing, handleBuyItem],
  );

  const renderTopUpItem = useCallback<ListRenderItem<ICaravanTopUp>>(
    ({ item }) => (
      <TopUpCard
        topUp={item}
        storeProduct={storeProducts[item.googleProductId]}
        isIAPReady={isReady}
        isProcessing={isProcessing}
        onBuy={handleBuyItem}
      />
    ),
    [storeProducts, isReady, isProcessing, handleBuyItem],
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

  const renderItem =
    activeTab === 'items'
      ? renderCaravanItem
      : (renderTopUpItem as ListRenderItem<ICaravanItem | ICaravanTopUp>);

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
            tintColor={COLORS.cyan}
            colors={[COLORS.cyan]}
          />
        }
      />
    </View>
  );
};

const CaravanContent = () => (
  <IAPProvider>
    <CaravanContentInner />
  </IAPProvider>
);

export default React.memo(CaravanContent);
