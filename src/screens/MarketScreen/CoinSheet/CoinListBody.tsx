import React, { useState, useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useListCoin } from '../../../hook/useCoinList';
import { useFavorite } from '../../../hook/favorite/favorite.hook';
import { CoinCard } from './CoinCard';
import { BinanceTickerMetadata } from '../../../services/binance/binance.types';
import { CoinListHeader } from './CoinListHeader';

type FilterType = 'favorites' | 'all';

export const CoinListBody: React.FC<{ id: string }> = ({ id }) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const { favorites, toggleFavorite } = useFavorite();
  const {
    list,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useListCoin({
    searchQuery,
    limit: 30,
  });

  const filteredList = useMemo(() => {
    if (activeFilter === 'favorites') {
      return list.filter(coin =>
        favorites.includes(coin.symbol.replace('USDT', '')),
      );
    }
    return list;
  }, [list, favorites, activeFilter]);

  const renderItem = ({ item }: { item: BinanceTickerMetadata }) => {
    const baseSymbol = item.symbol.replace('USDT', '');
    return (
      <CoinCard
        item={item}
        isFavorite={favorites.includes(baseSymbol)}
        onToggleFavorite={toggleFavorite}
      />
    );
  };

  return (
    <BottomSheetFlatList
      data={filteredList}
      keyExtractor={(item: BinanceTickerMetadata) => item.symbol}
      renderItem={renderItem}
      ListHeaderComponent={
        <CoinListHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          onRefresh={refetch}
        />
      }
      stickyHeaderIndices={[0]}
      contentContainerStyle={styles.listContent}
      onEndReached={() => {
        if (
          hasNextPage &&
          !isLoading &&
          !searchQuery &&
          activeFilter === 'all'
        ) {
          fetchNextPage();
        }
      }}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.footerLoader}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </View>
        ) : null
      }
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator
            style={{ marginTop: 20 }}
            color={theme.colors.primary}
          />
        ) : null
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  // YENI KISIM
  footerLoader: {
    paddingVertical: verticalScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
