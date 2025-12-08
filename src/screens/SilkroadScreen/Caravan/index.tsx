import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  FlatList,
  ListRenderItem,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import CaravanTitle from './CaravanTitle';
import CaravanFilter from './CaravanFilter';
import TopupCard from './TopupCard';
import RightCircle from '../../../assets/icons/right-circle.svg';
import { COLORS } from '../../../theme/colors';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import TopUpBackgroundImage from './TopUpBackgroundImage';
import ItemCard from './ItemCard';
import { IMAGES } from '../../../constants/images';
import {
  useCaravanItems,
  useTopUps,
  usePurchase,
} from '../../../hook/silkroad/silkroad.hook';
import { getCurrencySymbol } from '../../../utils/price';

import { useIAPController } from '../../../hook/iap/useIAPController';

export type Currency = 'USD' | 'GOLD';
type Filter = Currency | 'Items';

const Caravan = () => {
  const [filter, setFilter] = useState<Filter>('GOLD');
  const purchaseMutation = usePurchase();

  const handleFilterChange = useCallback((next: string) => {
    setFilter(next as Filter);
  }, []);

  // --- Layout Metrics ---
  const ITEM_WIDTH = horizontalScale(86);
  const ITEM_GAP = horizontalScale(25);
  const PAGE = 3;

  // List refs
  const listRef = useRef<FlatList<any>>(null);
  const [firstVisibleIndex, setFirstVisibleIndex] = useState<number>(0);

  const onViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: Array<{ index?: number | null }>;
    }) => {
      const indices = viewableItems
        .map(v => (typeof v.index === 'number' ? v.index : NaN))
        .filter(Number.isFinite) as number[];
      if (indices.length > 0) setFirstVisibleIndex(Math.min(...indices));
    },
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
    minimumViewTime: 50,
  }).current;

  // --- Data Fetching ---
  const {
    data: itemsPages,
    isLoading: isItemsLoading,
    isFetchingNextPage: isItemsFetchingNext,
    fetchNextPage: fetchNextItems,
    hasNextPage: hasNextItems,
    refetch: refetchItems,
  } = useCaravanItems();

  const {
    data: topupPages,
    isLoading: isTopupLoading,
    isFetchingNextPage: isTopupFetchingNext,
    fetchNextPage: fetchNextTopups,
    hasNextPage: hasNextTopups,
    refetch: refetchTopups,
  } = useTopUps(filter === 'GOLD' || filter === 'USD' ? filter : 'GOLD');

  // Flatten Data
  const topups = useMemo(
    () => (topupPages?.pages ?? []).flatMap(p => p.data),
    [topupPages],
  );

  const items = useMemo(
    () => (itemsPages?.pages ?? []).flatMap(p => p.data),
    [itemsPages],
  );

  // 1. Prepare Data for IAP Controller
  const productIds = useMemo(() => {
    const ids = new Set<string>();
    items.forEach(
      item => item.googleProductId && ids.add(item.googleProductId),
    );
    topups.forEach(
      topup => topup.googleProductId && ids.add(topup.googleProductId),
    );
    return Array.from(ids);
  }, [items, topups]);

  const allBackendItems = useMemo(() => [...items, ...topups], [items, topups]);

  // 2. Initialize IAP Controller 🔌
  const { isReady, storeProducts, requestPurchase, isProcessing } =
    useIAPController({
      productIds,
      backendItems: allBackendItems,
      onBackendPurchase: purchaseMutation.mutateAsync,
    });

  // 3. Price Resolution Logic
  const resolvePriceLabel = useCallback(
    (entry: {
      googleProductId?: string;
      defaultPrice: string;
      defaultPriceCurrency: string;
    }) => {
      if (entry.googleProductId && storeProducts[entry.googleProductId]) {
        return storeProducts[entry.googleProductId].displayPrice;
      }

      return `${getCurrencySymbol(entry.defaultPriceCurrency)}${
        entry.defaultPrice
      }`;
    },
    [storeProducts],
  );

  const handleBuyPress = useCallback(
    (entry: { googleProductId?: string }) => {
      if (!entry.googleProductId) {
        Alert.alert('Unavailable', 'Product not configured for Google Play.');
        return;
      }
      if (!isReady) {
        Alert.alert('Loading', 'Store connection is still initializing...');
        return;
      }

      requestPurchase(entry.googleProductId);
    },
    [isReady, requestPurchase],
  );

  const { listData, isLoading, isFetchingNext, fetchNext, hasNext } =
    useMemo(() => {
      if (filter === 'Items') {
        return {
          listData: items,
          isLoading: isItemsLoading,
          isFetchingNext: isItemsFetchingNext,
          fetchNext: fetchNextItems,
          hasNext: hasNextItems,
        };
      }
      return {
        listData: topups,
        isLoading: isTopupLoading,
        isFetchingNext: isTopupFetchingNext,
        fetchNext: fetchNextTopups,
        hasNext: hasNextTopups,
      };
    }, [
      filter,
      items,
      topups,
      isItemsLoading,
      isItemsFetchingNext,
      fetchNextItems,
      hasNextItems,
      isTopupLoading,
      isTopupFetchingNext,
      fetchNextTopups,
      hasNextTopups,
    ]);

  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    setFirstVisibleIndex(0);
    if (filter === 'Items') refetchItems();
    else refetchTopups();
  }, [filter, refetchItems, refetchTopups]);

  const scrollBy = useCallback(
    (delta: number) => {
      const target = Math.max(
        0,
        Math.min(Math.max(0, listData.length - 1), firstVisibleIndex + delta),
      );
      listRef.current?.scrollToIndex({ index: target, animated: true });
    },
    [firstVisibleIndex, listData.length],
  );

  const renderItem: ListRenderItem<any> = ({ item }) =>
    filter === 'Items' ? (
      <ItemCard
        id={item.id}
        name={item.name}
        image={IMAGES.default_item_image}
        endsAt={item.endsAt}
        priceLabel={resolvePriceLabel(item)}
        onBuy={() => handleBuyPress(item)}
        disabled={isProcessing}
      />
    ) : (
      <TopupCard
        id={item.id}
        backgroundImage={<TopUpBackgroundImage type={filter as Currency} />}
        toCurrency={item.currency}
        toAmount={item.amount}
        priceLabel={resolvePriceLabel(item)}
        onBuy={() => handleBuyPress(item)}
        disabled={isProcessing}
      />
    );

  const canScrollLeft = firstVisibleIndex > 0;
  const canScrollRight =
    firstVisibleIndex + PAGE < Math.max(0, listData.length);

  const getItemLayout = useCallback(
    (_data: ArrayLike<any> | null | undefined, index: number) => {
      const length = ITEM_WIDTH;
      const offset = index * (ITEM_WIDTH + ITEM_GAP);
      return { length, offset, index };
    },
    [ITEM_WIDTH, ITEM_GAP],
  );

  const snapToOffsets = useMemo(
    () => listData.map((_, i) => i * (ITEM_WIDTH + ITEM_GAP)),
    [listData, ITEM_WIDTH, ITEM_GAP],
  );

  const onScrollToIndexFailed = useCallback(
    (info: {
      index: number;
      highestMeasuredFrameIndex: number;
      averageItemLength: number;
    }) => {
      setTimeout(() => {
        listRef.current?.scrollToIndex({
          index: Math.min(info.index, info.highestMeasuredFrameIndex),
          animated: true,
        });
      }, 50);
    },
    [],
  );

  const onEndReached = useCallback(() => {
    if (hasNext && !isFetchingNext) {
      fetchNext();
    }
  }, [hasNext, isFetchingNext, fetchNext]);

  return (
    <View style={styles.container}>
      <CaravanTitle />
      <CaravanFilter filter={filter} onFilter={handleFilterChange} />

      <View style={styles.cardContainer}>
        <FlatList
          ref={listRef}
          horizontal
          data={listData}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          showsHorizontalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ width: ITEM_GAP }} />}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={getItemLayout}
          snapToOffsets={snapToOffsets}
          decelerationRate="fast"
          snapToAlignment="start"
          onScrollToIndexFailed={onScrollToIndexFailed}
          removeClippedSubviews
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={5}
          onEndReachedThreshold={0.5}
          onEndReached={onEndReached}
          ListEmptyComponent={
            isLoading ? (
              <View style={{ width: ITEM_WIDTH, height: verticalScale(105) }} />
            ) : null
          }
        />

        {canScrollLeft && (
          <TouchableOpacity
            style={styles.leftCircle}
            onPress={() => scrollBy(-PAGE)}
            activeOpacity={0.8}
          >
            <RightCircle
              width={verticalScale(26)}
              height={verticalScale(26)}
              color={COLORS.surfaceDark4}
              style={{ transform: [{ rotate: '180deg' }] }}
            />
          </TouchableOpacity>
        )}

        {canScrollRight && (
          <TouchableOpacity
            style={styles.rightCircle}
            onPress={() => scrollBy(PAGE)}
            activeOpacity={0.8}
          >
            <RightCircle
              width={verticalScale(26)}
              height={verticalScale(26)}
              color={COLORS.surfaceDark4}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default Caravan;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    gap: verticalScale(12),
    marginTop: verticalScale(26),
  },
  cardContainer: {
    width: '100%',
    paddingHorizontal: horizontalScale(40),
  },
  rightCircle: {
    position: 'absolute',
    right: horizontalScale(8),
    top: verticalScale(105 / 2 - 13),
  },
  leftCircle: {
    position: 'absolute',
    left: horizontalScale(8),
    top: verticalScale(105 / 2 - 13),
  },
});
