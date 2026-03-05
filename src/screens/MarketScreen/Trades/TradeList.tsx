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
import { useMarketFeed } from '../../../hook/market/market.hook';
import {
  IOrder,
  IPosition,
  ITrades,
} from '../../../services/market/market.types';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { TradeCard } from '../../../components/TradeCard';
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
      enableButtons: _enableButtons = true,
      onPress: _onPress,
      scrollEnabled = true,
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const internalListRef = useRef<SectionList>(null);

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

    const renderItem = useCallback(
      ({ item }: { item: MarketItem }) => {
        if ('variant' in item && item.variant === 'EMPTY') {
          return <TradeListEmptyComponent filter={filter} />;
        }

        if (filter === 'positions') {
          const pos = item as IPosition;

          return (
            <TradeCard
              variant="POSITION"
              positionId={pos.id}
              liqudationPrice={pos.liquidationPrice}
              pnlSnapshot={pos.pnlUsd}
              size={pos.sizeUsd}
              netValue={pos.marginUsd}
              entryPrice={pos.entryPrice}
              symbol={pos.symbol}
              leverage={pos.leverage}
              side={pos.side}
              source={'MANUAL'}
              tpPrice={pos.takeProfitPrice || undefined}
              slPrice={pos.stopLossPrice || undefined}
            />
          );
        }

        if (filter === 'orders') {
          const ord = item as IOrder;
          return (
            <TradeCard
              variant="ORDER"
              orderId={ord.id}
              limit={ord.entryPrice}
              estimatedLiqPrice={ord.entryPrice}
              size={ord.sizeUsd}
              netValue={ord.marginUsd}
              symbol={ord.symbol}
              leverage={ord.leverage}
              side={ord.side}
            />
          );
        }

        if (filter === 'trades') {
          const trd = item as ITrades;
          return (
            <TradeCard
              variant="TRADE"
              entryPrice={trd.entryPrice}
              closePrice={trd.closePrice}
              closedAt={trd.closedAt}
              closeReason={trd.closeReason}
              realizedPnl={trd.pnlUsd}
              size={trd.sizeUsd}
              netValue={trd.marginUsd}
              symbol={trd.symbol}
              leverage={trd.leverage}
              side={trd.side}
            />
          );
        }

        return null;
      },
      [filter],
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
            color={theme.colors.tradeBuy}
            style={{ marginTop: 20 }}
          />
        );
      if (isError)
        return (
          <Pressable onPress={() => refetch()}>
            <Text
              style={{
                color: theme.colors.tradeSell,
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

    const ItemSeparator = useCallback(() => {
      if (
        sections[0].data[0] &&
        'variant' in sections[0].data[0] &&
        sections[0].data[0].variant === 'EMPTY'
      )
        return null;
      return <View style={{ height: verticalScale(8) }} />;
    }, [sections]);

    const ListFooter = useCallback(
      () =>
        isFetchingNextPage ? (
          <ActivityIndicator color={theme.colors.tradeBuy} />
        ) : (
          <View style={{ height: 20 }} />
        ),
      [isFetchingNextPage, theme.colors.tradeBuy],
    );

    const SectionHeader = useCallback(
      () => (
        <View style={{ backgroundColor: theme.colors.background }}>
          {StickyHeaderComponent}
        </View>
      ),
      [StickyHeaderComponent, theme.colors.background],
    );

    return (
      <SectionList
        ref={internalListRef}
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        stickySectionHeadersEnabled={true}
        ListHeaderComponent={ListHeaderComponent}
        renderSectionHeader={SectionHeader}
        ItemSeparatorComponent={ItemSeparator}
        ListFooterComponent={ListFooter}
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

export default React.memo(TradeList);
