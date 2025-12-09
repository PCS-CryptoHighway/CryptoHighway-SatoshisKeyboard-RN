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
import TradeCard from './TradeCard';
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

type TradeListProps = {
  filter: 'positions' | 'orders' | 'trades';
  ListHeaderComponent?: React.ReactElement;
  StickyHeaderComponent?: React.ReactElement;
  enableButtons?: boolean;
  onPress?: () => void;
};

// MarketItem tipine EMPTY durumunu ekliyoruz ki TS kızmasın
type MarketItem =
  | IPosition
  | IOrder
  | ITrades
  | { id: string; variant: 'EMPTY'; symbol: string };

export const formatUsd = (value?: string | null) => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.startsWith('$') ? trimmed : `$${trimmed}`;
};

const mapPositionToCard = (
  item: IPosition,
  onClose: (id: string) => void,
  livePrice?: string,
) => {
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
    currentPrice: livePrice,
    pnlUsd: formatUsd(item.pnlUsd),
    pnlPercent,
    liqPrice: item.liquidationPrice
      ? formatUsd(item.liquidationPrice)
      : livePrice,
    onPressClose: () => onClose(item.id),
    actioned: item.actioned,
    fee: item.fee,
  };
};

const mapOrderToCard = (
  item: IOrder,
  onClose: (id: string) => void,
  livePrice?: string,
) => ({
  id: item.id,
  variant: 'ORDER' as const,
  symbol: item.symbol,
  leverage: item.leverage,
  side: item.side,
  size: formatUsd(item.sizeUsd),
  marginUsd: formatUsd(item.marginUsd),
  entryPrice: formatUsd(item.price ?? item.entryPrice),
  currentPrice: livePrice,
  pnlUsd: undefined,
  pnlPercent: undefined,
  liqPrice: item.liquidationPrice
    ? formatUsd(item.liquidationPrice)
    : livePrice,
  onPressClose: () => onClose(item.id),
});

const mapTradeToCard = (item: ITrades) => {
  let pnlPercent: number | undefined;
  if (item.marginUsd) {
    const pnl = parseFloat(item.pnlUsd.replace(/[^0-9.-]/g, ''));
    const margin = parseFloat(item.marginUsd.replace(/[^0-9.-]/g, ''));
    if (!isNaN(pnl) && !isNaN(margin) && margin !== 0) {
      pnlPercent = (pnl / margin) * 100;
    }
  }

  return {
    id: item.id,
    variant: 'TRADE' as const,
    symbol: item.symbol,
    leverage: item.leverage,
    side: item.side,
    size: formatUsd(item.sizeUsd),
    marginUsd: formatUsd(item.marginUsd),
    entryPrice: formatUsd(item.entryPrice),
    currentPrice: undefined,
    pnlUsd: formatUsd(item.pnlUsd),
    pnlPercent,
    liqPrice: undefined,
    closePrice: formatUsd(item.closePrice),
    closeReason: item.closeReason,
    closedAt: item.closedAt,
  };
};

const logger = createUILogger('MarketScreen:TradeList');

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
            t('empty.positions.description') ||
            'You have no active positions at the moment.',
        };
      case 'orders':
        return {
          title: t('empty.orders.title') || 'No Open Orders',
          desc:
            t('empty.orders.description') ||
            'Any open limit or stop orders will appear here.',
        };
      case 'trades':
        return {
          title: t('empty.trades.title') || 'No Trade History',
          desc:
            t('empty.trades.description') ||
            'Your closed trades history will be listed here.',
        };
      default:
        return {
          title: 'No Data',
          desc: 'There is nothing to display here.',
        };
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
    const { t } = useTranslation(undefined, { keyPrefix: 'trades' });
    const internalListRef = useRef<SectionList>(null);
    const closePositionMutation = useClosePosition();
    const closeOrderMutation = useCloseOrder();

    useImperativeHandle(
      ref,
      () => ({
        scrollToTop: () => {
          try {
            const scrollResponder = (
              internalListRef.current as any
            )?.getScrollResponder?.();
            if (scrollResponder?.scrollTo) {
              scrollResponder.scrollTo({ y: 0, animated: true });
            } else if (internalListRef.current?.scrollToLocation) {
              internalListRef.current.scrollToLocation({
                sectionIndex: 0,
                itemIndex: 0,
                animated: true,
                viewOffset: 0,
                viewPosition: 0,
              });
            }
          } catch (e) {
            console.debug('TradeList scrollToTop failed:', e);
          }
        },
        scrollToOffset: params => {
          try {
            const scrollResponder = (
              internalListRef.current as any
            )?.getScrollResponder?.();
            if (scrollResponder?.scrollTo) {
              scrollResponder.scrollTo({
                y: params.offset,
                animated: params.animated,
              });
            }
          } catch (e) {
            console.debug('TradeList scrollToOffset failed:', e);
          }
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
      isFetching,
      refetch,
    } = useMarketFeed(filter);
    useMarketData(filter === 'positions');
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Verileri düzleştiriyoruz
    const rawItems = useMemo(() => {
      if (!data) return [] as MarketItem[];
      const pages = data.pages as Array<{ data: MarketItem[] }>;
      const list: MarketItem[] = [];
      pages.forEach(page => {
        list.push(...page.data);
      });
      return list;
    }, [data]);

    // Header'ın kaybolmaması için, veri yoksa bile bir 'EMPTY' item oluşturuyoruz.
    // Bu sayede SectionList render ediliyor, header görünüyor,
    // ama içerik olarak TradeListEmptyComponent basılıyor.
    const sections = useMemo(() => {
      if (isLoading && rawItems.length === 0) {
        // Loading anında boş bir dizi dönelim, renderEmpty(Loading) çalışsın
        return [{ data: [] }];
      }

      if (!isLoading && !isError && rawItems.length === 0) {
        // Veri yoksa, FAKE bir item ekle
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

    const liveSymbols = useMemo(() => {
      if (filter === 'trades') return [];
      return rawItems.map(item => item.symbol);
    }, [filter, rawItems]);
    const livePrices = useLiveTickerBatch(liveSymbols);

    useEffect(() => {
      logger.info('Filter changed', { filter });
    }, [filter]);

    const handleLoadMore = useCallback(() => {
      if (!hasNextPage || isFetchingNextPage) return;
      // Eğer fake empty item varsa yüklemeye çalışma
      if (sections[0].data.some(i => (i as any).variant === 'EMPTY')) return;

      logger.info('Load more requested', { filter });
      fetchNextPage();
    }, [fetchNextPage, filter, hasNextPage, isFetchingNextPage, sections]);

    const handleRefresh = useCallback(async () => {
      try {
        const scrollResponder = (
          internalListRef.current as any
        )?.getScrollResponder?.();
        scrollResponder?.scrollTo?.({ y: 0, animated: true });
        setIsRefreshing(true);
        await refetch();
      } catch (e) {
        logger.warn('Refresh failed', { error: e });
      } finally {
        setIsRefreshing(false);
      }
    }, [refetch]);

    const renderFooter = useCallback(() => {
      if (isFetchingNextPage) {
        return (
          <View style={{ paddingVertical: verticalScale(12) }}>
            <ActivityIndicator color={theme.colors.primary} />
          </View>
        );
      }
      return <View style={{ height: verticalScale(20) }} />;
    }, [isFetchingNextPage, theme.colors.primary]);

    const renderEmpty = () => {
      // Sadece Yükleniyor veya Hata durumunda burası çalışsın.
      // Boş veri durumu artık renderItem içinde yönetiliyor.
      if (isLoading) {
        return (
          <View style={emptyStyles.container}>
            <ActivityIndicator color={theme.colors.primary} />
          </View>
        );
      }
      if (isError) {
        return (
          <Pressable style={emptyStyles.container} onPress={() => refetch()}>
            <Text style={[emptyStyles.title, { color: theme.colors.error }]}>
              {t('empty.error')}
            </Text>
          </Pressable>
        );
      }
      return null;
    };

    const renderItem = useCallback(
      ({ item }: { item: MarketItem }) => {
        // Eğer fake empty item geldiyse, direkt empty component'i bas
        if ('variant' in item && item.variant === 'EMPTY') {
          return <TradeListEmptyComponent filter={filter} />;
        }

        const normalizedSymbol = item.symbol
          ? item.symbol.trim().toUpperCase().endsWith('USDT')
            ? item.symbol.trim().toUpperCase()
            : `${item.symbol.trim().toUpperCase()}USDT`
          : item.symbol;
        const ticker = livePrices[normalizedSymbol];
        const currentPrice =
          ticker &&
          !ticker.isFallback &&
          ticker.priceString &&
          ticker.priceString.trim() !== ''
            ? formatUsd(removeTrailingZeros(ticker.priceString))
            : undefined;

        if (filter === 'positions') {
          const position = item as IPosition;
          return (
            <TradeCard
              {...mapPositionToCard(
                item as IPosition,
                id => {
                  if (!enableButtons) return;
                  closePositionMutation.mutate(id);
                },
                currentPrice,
              )}
              showActions={enableButtons}
              onPressTpSl={
                enableButtons
                  ? () => {
                      SheetAPI.open(
                        'custom',
                        {
                          render: sheetId => (
                            <TpSlBody
                              id={sheetId}
                              initialStopLoss=""
                              initialTakeProfit=""
                              onSave={(tp, sl) => {
                                console.log('POSITION TP/SL save', {
                                  id: position.id,
                                  tp,
                                  sl,
                                });
                              }}
                            />
                          ),
                        },
                        {
                          snapPoints: ['30%', '65%'],
                          allowBackdropClose: true,
                          wrapWithBase: true,
                          initialSnapIndex: 0,
                        },
                      );
                    }
                  : undefined
              }
              onPress={onPress}
            />
          );
        }
        if (filter === 'orders') {
          const order = item as IOrder;
          return (
            <TradeCard
              {...mapOrderToCard(
                item as IOrder,
                id => {
                  if (!enableButtons) return;
                  closeOrderMutation.mutate(id);
                },
                currentPrice,
              )}
              showActions={enableButtons}
              onPressTpSl={
                enableButtons
                  ? () => {
                      SheetAPI.open(
                        'custom',
                        {
                          render: sheetId => (
                            <TpSlBody
                              id={sheetId}
                              initialStopLoss=""
                              initialTakeProfit=""
                              onSave={(tp, sl) => {
                                console.log('ORDER TP/SL save', {
                                  id: order.id,
                                  tp,
                                  sl,
                                });
                              }}
                            />
                          ),
                        },
                        {
                          snapPoints: ['30%'],
                          allowBackdropClose: true,
                          wrapWithBase: true,
                        },
                      );
                    }
                  : undefined
              }
            />
          );
        }
        return <TradeCard {...mapTradeToCard(item as ITrades)} />;
      },
      [
        closeOrderMutation,
        closePositionMutation,
        filter,
        livePrices,
        enableButtons,
        onPress,
      ],
    );

    return (
      <SectionList
        ref={internalListRef}
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        scrollEnabled={true}
        stickySectionHeadersEnabled={true}
        ListHeaderComponent={ListHeaderComponent}
        renderSectionHeader={() => (
          <View style={{ backgroundColor: theme.colors.background }}>
            {StickyHeaderComponent}
          </View>
        )}
        ItemSeparatorComponent={() => {
          // Empty durumunda separator olmasın
          return <View style={{ height: verticalScale(8) }} />;
        }}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(100) }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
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
