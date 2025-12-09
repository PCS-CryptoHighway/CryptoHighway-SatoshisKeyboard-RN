import React, {
  useCallback,
  useEffect,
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
import { useMarketData } from '../../../hook/useMarketData';
import { createUILogger } from '../../../utils/logger';
import { useLiveTickerBatch } from '../../../hook/useLiveTicker';
import { removeTrailingZeros } from '../../../utils/price';
import { useTranslation } from 'react-i18next';
import { SheetAPI } from '../../../store/sheetStore';
import { TpSlBody } from '../../../components/Sheet/TpSlBody';

// YENİ BİLEŞENLERİN IMPORTLARI (Yollarını projene göre ayarla)
import { BaseTradeCard, Footer } from './BaseTradeCard';
import { PositionBody } from './PositionBody';
import { OrderBody } from './OrderBody';
import { TradeBody } from './TradeBody';
import PnLTag from '../../../components/PnLTag'; // PnL Tag bileşenin

type TradeListProps = {
  filter: 'positions' | 'orders' | 'trades';
  ListHeaderComponent?: React.ReactElement;
  StickyHeaderComponent?: React.ReactElement;
  enableButtons?: boolean;
  onPress?: () => void;
};

// MarketItem tipine EMPTY durumunu ekliyoruz
type MarketItem =
  | IPosition
  | IOrder
  | ITrades
  | { id: string; variant: 'EMPTY'; symbol: string };

export const formatUsd = (value?: string | number | null) => {
  if (value === undefined || value === null) return undefined;
  const strVal = String(value).trim();
  if (!strVal) return undefined;
  return strVal.startsWith('$') ? strVal : `$${strVal}`;
};

const logger = createUILogger('MarketScreen:TradeList');

export type TradeListHandle = {
  scrollToTop: () => void;
  scrollToOffset: (params: { offset: number; animated?: boolean }) => void;
};

// --- EMPTY COMPONENT ---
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
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const internalListRef = useRef<SectionList>(null);
    const closePositionMutation = useClosePosition();
    const closeOrderMutation = useCloseOrder();

    // Scroll metodlarını expose et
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

    useMarketData(filter === 'positions');
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Data Flattening
    const rawItems = useMemo(() => {
      if (!data) return [] as MarketItem[];
      return data.pages.flatMap(page => page.data);
    }, [data]);

    // Live Prices Logic
    const liveSymbols = useMemo(() => {
      if (filter === 'trades') return [];
      return rawItems.map(item => item.symbol);
    }, [filter, rawItems]);
    const livePrices = useLiveTickerBatch(liveSymbols);

    // Sections Logic with Fake Empty Item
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

    // --- ACTIONS ---
    const handleTpSlSheet = useCallback(
      (id: string, initialTp?: string, initialSl?: string) => {
        SheetAPI.open(
          'custom',
          {
            render: sheetId => (
              <TpSlBody
                id={sheetId}
                initialTakeProfit={initialTp || ''}
                initialStopLoss={initialSl || ''}
                onSave={(tp, sl) => console.log('Save TP/SL', { id, tp, sl })}
              />
            ),
          },
          { snapPoints: ['30%', '65%'], wrapWithBase: true },
        );
      },
      [],
    );

    // --- RENDER ITEM ---
    const renderItem = useCallback(
      ({ item }: { item: MarketItem }) => {
        // 1. EMPTY CHECK
        if ('variant' in item && item.variant === 'EMPTY') {
          return <TradeListEmptyComponent filter={filter} />;
        }

        // 2. LIVE PRICE CALC
        const normalizedSymbol = item.symbol
          ? item.symbol.trim().toUpperCase().endsWith('USDT')
            ? item.symbol.trim().toUpperCase()
            : `${item.symbol.trim().toUpperCase()}USDT`
          : '';
        const ticker = livePrices[normalizedSymbol];
        const currentPrice =
          ticker && !ticker.isFallback && ticker.priceString
            ? formatUsd(removeTrailingZeros(ticker.priceString))
            : undefined;

        // 3. RENDER BY TYPE
        if (filter === 'positions') {
          const pos = item as IPosition;

          // PnL Calculation
          let pnlPercent = 0;
          if (pos.pnlUsd && pos.marginUsd) {
            const p = parseFloat(pos.pnlUsd.replace(/[^0-9.-]/g, ''));
            const m = parseFloat(pos.marginUsd.replace(/[^0-9.-]/g, ''));
            if (m !== 0) pnlPercent = (p / m) * 100;
          }
          const pnlColor = (pos.pnlUsd || '').includes('-')
            ? theme.colors.error
            : theme.colors.primary;

          return (
            <BaseTradeCard
              symbol={pos.symbol}
              leverage={pos.leverage}
              side={pos.side}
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
                    {formatUsd(pos.pnlUsd)}
                  </Text>
                  <PnLTag value={pnlPercent} suffix="%" />
                </View>
              }
              bodyComponent={
                <PositionBody
                  size={formatUsd(pos.sizeUsd) || ''}
                  marginUsd={formatUsd(pos.marginUsd) || ''}
                  entryPrice={formatUsd(pos.entryPrice) || ''}
                  currentPrice={currentPrice || formatUsd(pos.entryPrice) || ''}
                  liqudationPrice={formatUsd(pos.liquidationPrice) || ''}
                  harvested={pos.actioned || false}
                />
              }
              footerComponent={
                enableButtons ? (
                  <Footer
                    leverage={pos.leverage}
                    isOrder={false}
                    onPressClose={() => closePositionMutation.mutate(pos.id)}
                    onPressTpSl={() => handleTpSlSheet(pos.id)}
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
                  size={formatUsd(ord.sizeUsd) || ''}
                  marginUsd={formatUsd(ord.marginUsd) || ''}
                  entryPrice={formatUsd(ord.price || ord.entryPrice) || ''}
                  currentPrice={currentPrice || ''}
                />
              }
              footerComponent={
                enableButtons ? (
                  <Footer
                    leverage={ord.leverage}
                    isOrder={true}
                    onPressClose={() => closeOrderMutation.mutate(ord.id)}
                    onPressTpSl={() => handleTpSlSheet(ord.id)}
                  />
                ) : undefined
              }
            />
          );
        }

        if (filter === 'trades') {
          const trd = item as ITrades;
          const pnlColor = (trd.pnlUsd || '').includes('-')
            ? theme.colors.error
            : theme.colors.primary;
          return (
            <BaseTradeCard
              symbol={trd.symbol}
              leverage={trd.leverage}
              side={trd.side}
              headerRightComponent={
                <Text
                  style={{
                    color: pnlColor,
                    fontSize: moderateScale(12),
                    fontFamily: 'DMSans-Medium',
                  }}
                >
                  {formatUsd(trd.pnlUsd)}
                </Text>
              }
              bodyComponent={
                <TradeBody
                  size={formatUsd(trd.sizeUsd) || ''}
                  marginUsd={formatUsd(trd.marginUsd) || ''}
                  leverage={trd.leverage}
                  entryPrice={formatUsd(trd.entryPrice) || ''}
                  closePrice={formatUsd(trd.closePrice) || ''}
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
        livePrices,
        enableButtons,
        closePositionMutation,
        closeOrderMutation,
        theme.colors,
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
