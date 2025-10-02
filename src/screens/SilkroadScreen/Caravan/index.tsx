import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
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
import { useCurrentRotation } from '../../../hook/silkroad/silkroad.hook';
import { useTopUps } from '../../../hook/silkroad/silkroad.hook';
// 🔌 hooks

export type Currency = 'USD' | 'PCS';

type Filter = Currency | 'Items';

const Caravan = () => {
  const [filter, setFilter] = useState<Filter>('PCS');

  const handleFilterChange = useCallback((next: string) => {
    // güvenli cast: dışarıdan zaten PCS | USD | Items geliyor
    setFilter(next as Filter);
  }, []);

  // --- layout metrics ---
  const ITEM_WIDTH = horizontalScale(86);
  const ITEM_GAP = horizontalScale(25);
  const PAGE = 3;

  // list ref & visible indices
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

  // --- data via hooks ---
  const {
    data: rotationPages,
    isLoading: isRotationLoading,
    isFetchingNextPage: isRotationFetchingNext,
    fetchNextPage: fetchNextRotation,
    hasNextPage: hasNextRotation,
    refetch: refetchRotation,
  } = useCurrentRotation();

  const {
    data: topupPages,
    isLoading: isTopupLoading,
    isFetchingNextPage: isTopupFetchingNext,
    fetchNextPage: fetchNextTopups,
    hasNextPage: hasNextTopups,
    refetch: refetchTopups,
  } = useTopUps(filter === 'PCS' || filter === 'USD' ? filter : 'PCS'); // param gerekli; Items iken önemli değil

  // flatten helpers
  const topups = useMemo(
    () => (topupPages?.pages ?? []).flatMap(p => p.data),
    [topupPages],
  );

  const items = useMemo(
    () => (rotationPages?.pages ?? []).flatMap(p => p.data),
    [rotationPages],
  );

  // aktif listedeki veri + loading flags + nextpage fetch
  const { listData, isLoading, isFetchingNext, fetchNext, hasNext } =
    useMemo(() => {
      if (filter === 'Items') {
        return {
          listData: items,
          isLoading: isRotationLoading,
          isFetchingNext: isRotationFetchingNext,
          fetchNext: fetchNextRotation,
          hasNext: hasNextRotation,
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
      isRotationLoading,
      isRotationFetchingNext,
      fetchNextRotation,
      hasNextRotation,
      isTopupLoading,
      isTopupFetchingNext,
      fetchNextTopups,
      hasNextTopups,
    ]);

  // filtre değiştiğinde başa sar
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    setFirstVisibleIndex(0);
    // mevcut filtre veri kaynağını tazele
    if (filter === 'Items') refetchRotation();
    else refetchTopups();
  }, [filter, refetchRotation, refetchTopups]);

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

  // renderers
  const renderItem: ListRenderItem<any> = ({ item }) =>
    filter === 'Items' ? (
      <ItemCard
        id={item.id}
        name={item.category}
        //Fixme: item.imageUrl is not working
        image={IMAGES.default_item_image}
        fiatAmount={item.fiatAmount}
        fiatCurrency={item.fiatCurrency}
      />
    ) : (
      <TopupCard
        id={item.id}
        backgroundImage={<TopUpBackgroundImage type={filter as Currency} />}
        fiatAmount={item.fiatAmount}
        fiatCurrency={item.fiatCurrency}
        toCurrency={item.toCurrency}
        toAmount={item.toAmount}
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
          // basit bir loading boşluğu göstermek istersen:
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
