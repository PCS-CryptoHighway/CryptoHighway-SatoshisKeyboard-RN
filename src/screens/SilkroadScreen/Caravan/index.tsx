import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  ListRenderItem,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import CaravanTitle from './CaravanTitle';
import CaravanFilter from './CaravanFilter';
import CaravanCard from './CaravanCard';
import TopupCard from './TopupCard';
import RightCircle from '../../../assets/icons/right-circle.svg';
import { IMAGES } from '../../../constants/images';
import { COLORS } from '../../../theme/colors';
import { horizontalScale, verticalScale } from '../../../utils/metrics';

type CaravanProps = {};

export type Currency = 'USD' | 'PCS';

type CaravanItem = {
  id: string;
  amount: string;
  amountCurrency: string;
  topupAmount: string;
};

const Caravan: React.FC<CaravanProps> = () => {
  const [filter, setFilter] = useState<string>('PCS');

  const handleFilterChange = useCallback((next: string) => {
    setFilter(next);
  }, []);

  const data: CaravanItem[] = useMemo(
    () => [
      { id: '1', amount: '0.05', amountCurrency: '$', topupAmount: '1' },
      { id: '2', amount: '0.10', amountCurrency: '$', topupAmount: '5' },
      { id: '3', amount: '0.15', amountCurrency: '$', topupAmount: '10' },
      { id: '4', amount: '0.20', amountCurrency: '$', topupAmount: '25' },
      { id: '5', amount: '0.25', amountCurrency: '$', topupAmount: '50' },
      { id: '6', amount: '0.30', amountCurrency: '$', topupAmount: '100' },
      { id: '7', amount: '0.35', amountCurrency: '$', topupAmount: '250' },
      { id: '8', amount: '0.40', amountCurrency: '$', topupAmount: '500' },
      { id: '9', amount: '0.45', amountCurrency: '$', topupAmount: '1K' },
      { id: '10', amount: '0.50', amountCurrency: '$', topupAmount: '10K' },
    ],
    [],
  );

  // --- layout metrics ---
  const ITEM_WIDTH = horizontalScale(86);
  const ITEM_GAP = horizontalScale(25);
  const PAGE = 3;

  // FlatList ref & visible indices
  const listRef = useRef<FlatList<CaravanItem>>(null);
  const [firstVisibleIndex, setFirstVisibleIndex] = useState<number>(0);
  const [lastVisibleIndex, setLastVisibleIndex] = useState<number>(0);

  const onViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: Array<{ index?: number | null }>;
    }) => {
      const indices = viewableItems
        .map(v => (typeof v.index === 'number' ? v.index : NaN))
        .filter(n => Number.isFinite(n)) as number[];
      if (indices.length > 0) {
        setFirstVisibleIndex(Math.min(...indices));
        setLastVisibleIndex(Math.max(...indices));
      }
    },
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
    minimumViewTime: 50,
  }).current;

  const scrollBy = useCallback(
    (delta: number) => {
      const target = Math.max(
        0,
        Math.min(data.length - 1, firstVisibleIndex + delta),
      );
      listRef.current?.scrollToIndex({ index: target, animated: true });
    },
    [firstVisibleIndex, data.length],
  );

  const renderItem: ListRenderItem<CaravanItem> = ({ item }) => (
    <CaravanCard
      from={
        <TopupCard currency={filter as Currency} amount={item.topupAmount} />
      }
      backgroundImage={IMAGES.pcs_logo}
      amount={item.amount}
      amountCurrency={item.amountCurrency}
    />
  );

  const canScrollLeft = firstVisibleIndex > 0;
  const canScrollRight = firstVisibleIndex + PAGE < data.length;

  const getItemLayout = useCallback(
    (data: ArrayLike<CaravanItem> | null | undefined, index: number) => {
      const length = ITEM_WIDTH;
      const offset = index * (ITEM_WIDTH + ITEM_GAP);
      return { length, offset, index };
    },
    [ITEM_WIDTH, ITEM_GAP],
  );

  const snapToOffsets = useMemo(
    () => data.map((_, i) => i * (ITEM_WIDTH + ITEM_GAP)),
    [data, ITEM_WIDTH, ITEM_GAP],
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

  return (
    <View style={styles.container}>
      <CaravanTitle />
      <CaravanFilter filter={filter} onFilter={handleFilterChange} />

      <View style={styles.cardContainer}>
        <FlatList
          ref={listRef}
          horizontal
          data={data}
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
