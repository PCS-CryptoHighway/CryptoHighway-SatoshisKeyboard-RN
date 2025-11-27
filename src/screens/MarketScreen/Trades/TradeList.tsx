import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import TradeCard from './TradeCard';
import { verticalScale } from '../../../utils/metrics';
import {
  useMarketFeed,
  useCloseOrder,
  useClosePosition,
} from '../../../hook/market/market.hook';
import {
  IOrder,
  IPosition,
  ITrades,
} from '../../../services/market/market.types';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useMarketData } from '../../../hook/useMarketData';
import { createUILogger } from '../../../utils/logger';

type TradeListProps = {
  filter: 'positions' | 'orders' | 'trades';
};

type MarketItem = IPosition | IOrder | ITrades;

const formatUsd = (value?: string | null) => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.startsWith('$') ? trimmed : `$${trimmed}`;
};

const mapPositionToCard = (item: IPosition, onClose: (id: string) => void) => {
  // PnL percent hesapla: (pnlUsd / marginUsd) * 100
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
    currentPrice: undefined,
    pnlUsd: formatUsd(item.pnlUsd),
    pnlPercent,
    liqPrice: formatUsd(item.liqPrice ?? undefined),
    onPressClose: () => onClose(item.id),
  };
};

const mapOrderToCard = (item: IOrder, onClose: (id: string) => void) => ({
  id: item.id,
  variant: 'ORDER' as const,
  symbol: item.symbol,
  leverage: item.leverage,
  side: item.side,
  size: formatUsd(item.sizeUsd),
  marginUsd: formatUsd(item.marginUsd),
  entryPrice: formatUsd(item.price ?? item.entryPrice),
  currentPrice: undefined,
  pnlUsd: undefined,
  pnlPercent: undefined,
  liqPrice: undefined,
  onPressClose: () => onClose(item.id),
});

const mapTradeToCard = (item: ITrades) => ({
  id: item.id,
  variant: 'TRADE' as const,
  symbol: item.symbol,
  leverage: item.leverage,
  side: item.side,
  size: formatUsd(item.sizeUsd),
  marginUsd: formatUsd(item.marginUsd),
  entryPrice: formatUsd(item.entryPrice),
  currentPrice: formatUsd(item.closePrice),
  pnlUsd: formatUsd(item.pnlUsd),
  pnlPercent: undefined,
  liqPrice: formatUsd(item.liqPrice ?? undefined),
});

const logger = createUILogger('MarketScreen:TradeList');

const TradeList: React.FC<TradeListProps> = ({ filter }) => {
  const { theme } = useTheme();
  const closePositionMutation = useClosePosition();
  const closeOrderMutation = useCloseOrder();
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useMarketFeed(filter);

  const items = useMemo(() => {
    if (!data) {
      return [] as MarketItem[];
    }
    const pages = data.pages as Array<{ data: MarketItem[] }>;
    const list: MarketItem[] = [];
    pages.forEach(page => {
      list.push(...page.data);
    });
    return list;
  }, [data]);

  const positionIds = useMemo(() => {
    if (filter !== 'positions') return [];
    return (items as IPosition[]).map(position => position.id);
  }, [filter, items]);

  useMarketData(positionIds);

  useEffect(() => {
    logger.info('Filter changed', { filter });
  }, [filter]);

  useEffect(() => {
    logger.debug('Item list updated', { filter, count: items.length });
  }, [filter, items.length]);

  useEffect(() => {
    if (filter !== 'positions') return;
    logger.debug('Position subscriptions updated', {
      count: positionIds.length,
    });
  }, [filter, positionIds.length]);

  const handleLoadMore = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) {
      logger.debug('Load more skipped', { hasNextPage, isFetchingNextPage });
      return;
    }
    logger.info('Load more requested', { filter });
    fetchNextPage();
  }, [fetchNextPage, filter, hasNextPage, isFetchingNextPage]);

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={{ paddingVertical: verticalScale(12) }}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      );
    }
    if (hasNextPage) {
      return (
        <Pressable style={footerStyles.loadMore} onPress={handleLoadMore}>
          <Text style={footerStyles.loadMoreText}>Load more</Text>
        </Pressable>
      );
    }
    return null;
  }, [handleLoadMore, hasNextPage, isFetchingNextPage, theme.colors.primary]);

  const renderEmpty = () => {
    if (isLoading) {
      logger.debug('Render empty state: loading');
      return (
        <View style={footerStyles.emptyWrapper}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      );
    }
    if (isError) {
      logger.warn('Render empty state: error');
      return (
        <Pressable style={footerStyles.emptyWrapper} onPress={() => refetch()}>
          <Text style={footerStyles.emptyText}>
            Failed to load. Tap to retry.
          </Text>
        </Pressable>
      );
    }
    logger.debug('Render empty state: no data');
    return (
      <View style={footerStyles.emptyWrapper}>
        <Text style={footerStyles.emptyText}>No data</Text>
      </View>
    );
  };

  const renderItem = useCallback(
    ({ item }: { item: IPosition | IOrder | ITrades }) => {
      if (filter === 'positions') {
        return (
          <TradeCard
            {...mapPositionToCard(item as IPosition, id =>
              closePositionMutation.mutate(id),
            )}
          />
        );
      }
      if (filter === 'orders') {
        return (
          <TradeCard
            {...mapOrderToCard(item as IOrder, id =>
              closeOrderMutation.mutate(id),
            )}
          />
        );
      }
      return <TradeCard {...mapTradeToCard(item as ITrades)} />;
    },
    [closeOrderMutation, closePositionMutation, filter],
  );

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      ItemSeparatorComponent={() => (
        <View style={{ height: verticalScale(8) }} />
      )}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
    />
  );
};

const footerStyles = {
  loadMore: {
    alignItems: 'center' as const,
    paddingVertical: verticalScale(12),
  },
  loadMoreText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 14,
    color: '#fff',
  },
  emptyWrapper: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: verticalScale(16),
  },
  emptyText: {
    fontFamily: 'DMSans-Regular',
    fontSize: 14,
    color: '#fff',
  },
};

export default TradeList;
