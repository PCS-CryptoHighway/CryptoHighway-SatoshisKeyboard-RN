import React, {
  useCallback,
  useMemo,
  forwardRef,
  useRef,
  useImperativeHandle,
  useState,
} from 'react';
import {
  ActivityIndicator,
  SectionList,
  Pressable,
  Text,
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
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
import { useTranslation } from 'react-i18next';
import { SheetAPI } from '../../../store/sheetStore';
import { TpSlBody } from '../../../components/Sheet/TpSlBody';
import { BaseTradeCard, Footer } from './BaseTradeCard';
import { PositionBody } from './PositionBody';
import { OrderBody } from './OrderBody';
import { TradeBody } from './TradeBody';

import { StaticPnLBadge } from '../../../components/StaticPnLBadge';
import { LivePnLBadge } from '../../../components/LivePnLBadge';
type TradeListProps = {
  filter: 'positions' | 'orders' | 'trades';
  ListHeaderComponent?: React.ReactElement;
  StickyHeaderComponent?: React.ReactElement;
  enableButtons?: boolean;
  onPress?: () => void;
  scrollEnabled?: boolean;
};

type MarketItem =
  | IPosition
  | IOrder
  | ITrades
  | { id: string; variant: 'EMPTY'; symbol: string };

export type TradeListHandle = {
  scrollToTop: () => void;
  scrollToOffset: (params: { offset: number; animated?: boolean }) => void;
};

const TradeListEmptyComponent = ({
  filter,
  containerStyle,
}: {
  filter: 'positions' | 'orders' | 'trades';
  containerStyle?: ViewStyle;
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'trades' });

  const getEmptyContent = () => {
    switch (filter) {
      case 'positions':
        return {
          title: t('empty.positions.title') || 'No Open Positions',
          desc:
            t('empty.positions.description') || 'You have no active positions.',
        };
      case 'orders':
        return {
          title: t('empty.orders.title') || 'No Open Orders',
          desc:
            t('empty.orders.description') ||
            'Any open orders will appear here.',
        };
      case 'trades':
        return {
          title: t('empty.trades.title') || 'No Trade History',
          desc: t('empty.trades.description') || 'Your closed trades history.',
        };
      default:
        return { title: 'No Data', desc: 'Nothing to display.' };
    }
  };

  const content = getEmptyContent();

  return (
    <View style={[emptyStyles.container, containerStyle]}>
      <Text style={[emptyStyles.title, { color: theme.colors.onBackground }]}>
        {content.title}
      </Text>
      <Text
        style={[emptyStyles.description, { color: theme.colors.text.muted2 }]}
      >
        {content.desc}
      </Text>
    </View>
  );
};

const TradeList = forwardRef<TradeListHandle, TradeListProps>(
  (
    {
      filter,
      ListHeaderComponent,
      StickyHeaderComponent,
      enableButtons = true,
      onPress,
      scrollEnabled = true,
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const internalListRef = useRef<SectionList>(null);
    const closePositionMutation = useClosePosition();
    const closeOrderMutation = useCloseOrder();

    useImperativeHandle(
      ref,
      () => ({
        scrollToTop: () => {
          (internalListRef.current as any)
            ?.getScrollResponder?.()
            ?.scrollTo({ y: 0, animated: true });
        },
        scrollToOffset: params => {
          (internalListRef.current as any)
            ?.getScrollResponder?.()
            ?.scrollTo({ y: params.offset, animated: params.animated });
        },
      }),
      [],
    );

    const {
      data,
      isLoading,
      isError,
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      refetch,
    } = useMarketFeed(filter);

    const [isRefreshing, setIsRefreshing] = useState(false);

    const rawItems = useMemo(() => {
      if (!data) return [] as MarketItem[];
      return data.pages.flatMap(page => page.data);
    }, [data]);

    const sections = useMemo(() => {
      if (isLoading && rawItems.length === 0) return [{ data: [] }];
      if (!isLoading && !isError && rawItems.length === 0) {
        return [
          {
            data: [
              { id: 'empty_placeholder', variant: 'EMPTY', symbol: '' },
            ] as MarketItem[],
          },
        ];
      }
      return [{ data: rawItems }];
    }, [rawItems, isLoading, isError]);

    const handleTpSlSheet = useCallback(
      (
        id: string,
        type: 'position' | 'order',
        side: 'LONG' | 'SHORT',
        entryPrice: string,
        initialTp?: string,
        initialSl?: string,
      ) => {
        SheetAPI.open(
          'custom',
          {
            render: sheetId => (
              <TpSlBody
                id={sheetId}
                targetId={id}
                type={type}
                side={side}
                entryPrice={parseFloat(entryPrice)}
                initialTakeProfit={initialTp || ''}
                initialStopLoss={initialSl || ''}
              />
            ),
          },
          {
            snapPoints: ['40%', '75%'],
            wrapWithBase: true,
            initialSnapIndex: 0,
          },
        );
      },
      [],
    );

    const renderItem = useCallback(
      ({ item }: { item: MarketItem }) => {
        if ('variant' in item && item.variant === 'EMPTY') {
          return <TradeListEmptyComponent filter={filter} />;
        }

        if (filter === 'positions') {
          const pos = item as IPosition;

          return (
            <BaseTradeCard
              symbol={pos.symbol}
              leverage={pos.leverage}
              side={pos.side}
              headerRightComponent={
                <LivePnLBadge
                  positionId={pos.id}
                  initialPnl={pos.pnlUsd}
                  marginUsd={pos.marginUsd}
                />
              }
              bodyComponent={
                <PositionBody
                  size={pos.sizeUsd}
                  marginUsd={pos.marginUsd}
                  entryPrice={pos.entryPrice}
                  symbol={pos.symbol}
                  liqudationPrice={pos.liquidationPrice}
                  harvested={pos.actioned || false}
                  takeProfitPrice={pos.takeProfitPrice ?? undefined}
                  stopLossPrice={pos.stopLossPrice ?? undefined}
                />
              }
              footerComponent={
                enableButtons ? (
                  <Footer
                    leverage={pos.leverage}
                    isOrder={false}
                    onPressClose={() => closePositionMutation.mutate(pos.id)}
                    onPressTpSl={() =>
                      handleTpSlSheet(
                        pos.id,
                        'position',
                        pos.side,
                        pos.entryPrice,
                        pos.takeProfitPrice ?? undefined,
                        pos.stopLossPrice ?? undefined,
                      )
                    }
                  />
                ) : undefined
              }
              onPress={onPress}
            />
          );
        }

        if (filter === 'orders') {
          const ord = item as IOrder;
          return (
            <BaseTradeCard
              symbol={ord.symbol}
              leverage={ord.leverage}
              side={ord.side}
              bodyComponent={
                <OrderBody
                  size={ord.sizeUsd}
                  marginUsd={ord.marginUsd}
                  entryPrice={ord.price || ord.entryPrice}
                  symbol={ord.symbol}
                  takeProfitPrice={ord.takeProfitPrice ?? undefined}
                  stopLossPrice={ord.stopLossPrice ?? undefined}
                />
              }
              footerComponent={
                enableButtons ? (
                  <Footer
                    leverage={ord.leverage}
                    isOrder={true}
                    onPressClose={() => closeOrderMutation.mutate(ord.id)}
                    onPressTpSl={() =>
                      handleTpSlSheet(
                        ord.id,
                        'order',
                        ord.side,
                        ord.price || ord.entryPrice,
                        ord.takeProfitPrice ?? undefined,
                        ord.stopLossPrice ?? undefined,
                      )
                    }
                  />
                ) : undefined
              }
            />
          );
        }

        if (filter === 'trades') {
          const trd = item as ITrades;
          return (
            <BaseTradeCard
              symbol={trd.symbol}
              leverage={trd.leverage}
              side={trd.side}
              headerRightComponent={
                <StaticPnLBadge pnl={trd.pnlUsd} margin={trd.marginUsd} />
              }
              bodyComponent={
                <TradeBody
                  size={trd.sizeUsd}
                  marginUsd={trd.marginUsd}
                  leverage={trd.leverage}
                  entryPrice={trd.entryPrice}
                  closePrice={trd.closePrice}
                  closedAt={
                    trd.closedAt ? new Date(trd.closedAt).toLocaleString() : ''
                  }
                  closeReason={trd.closeReason || ''}
                />
              }
            />
          );
        }

        return null;
      },
      [
        filter,
        enableButtons,
        closePositionMutation,
        closeOrderMutation,
        handleTpSlSheet,
        onPress,
      ],
    );

    const handleLoadMore = useCallback(() => {
      if (!hasNextPage || isFetchingNextPage) return;
      if (sections[0].data.some(i => (i as any).variant === 'EMPTY')) return;
      fetchNextPage();
    }, [fetchNextPage, hasNextPage, isFetchingNextPage, sections]);

    const handleRefresh = useCallback(async () => {
      setIsRefreshing(true);
      await refetch();
      setIsRefreshing(false);
    }, [refetch]);

    const renderEmpty = () => {
      if (isLoading)
        return (
          <ActivityIndicator
            color={theme.colors.primary}
            style={{ marginTop: 20 }}
          />
        );
      if (isError)
        return (
          <Pressable onPress={() => refetch()}>
            <Text
              style={{
                color: theme.colors.error,
                textAlign: 'center',
                marginTop: 20,
              }}
            >
              Tap to retry
            </Text>
          </Pressable>
        );
      return null;
    };

    return (
      <SectionList
        ref={internalListRef}
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        stickySectionHeadersEnabled={true}
        ListHeaderComponent={ListHeaderComponent}
        renderSectionHeader={() => (
          <View style={{ backgroundColor: theme.colors.background }}>
            {StickyHeaderComponent}
          </View>
        )}
        ItemSeparatorComponent={() => {
          if (
            sections[0].data[0] &&
            'variant' in sections[0].data[0] &&
            sections[0].data[0].variant === 'EMPTY'
          )
            return null;
          return <View style={{ height: verticalScale(8) }} />;
        }}
        ListFooterComponent={() =>
          isFetchingNextPage ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : (
            <View style={{ height: 20 }} />
          )
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{ paddingBottom: verticalScale(100) }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        scrollEnabled={scrollEnabled}
      />
    );
  },
);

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

export default TradeList;
