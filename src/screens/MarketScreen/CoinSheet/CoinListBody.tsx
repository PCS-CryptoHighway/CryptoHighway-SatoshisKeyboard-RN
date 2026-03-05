import React, { useState, useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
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

export const CoinListBody: React.FC<{ id: string }> = ({ id: _id }) => {
  const { t } = useTranslation();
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
        onToggleFavorite={() => toggleFavorite(baseSymbol)}
      />
    );
  };

  const renderEmptyComponent = () => {
    if (isLoading) {
      return (
        <ActivityIndicator
          style={{ marginTop: 20 }}
          color={theme.colors.tradeBuy}
        />
      );
    }

    if (activeFilter === 'favorites' && filteredList.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text
            style={[styles.emptyTitle, { color: theme.colors.onBackground }]}
          >
            {t('coinList.empty.favorites.title', 'No Favorites Yet')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            {t(
              'coinList.empty.favorites.subtitle',
              'Add coins to your favorites to see them here.',
            )}
          </Text>
        </View>
      );
    }

    if (searchQuery && filteredList.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text
            style={[styles.emptyTitle, { color: theme.colors.onBackground }]}
          >
            {t('coinList.empty.search.title', 'No Results Found')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            {t(
              'coinList.empty.search.subtitle',
              'Try searching for a different coin.',
            )}
          </Text>
        </View>
      );
    }

    return null;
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
            <ActivityIndicator size="small" color={theme.colors.tradeBuy} />
          </View>
        ) : null
      }
      ListEmptyComponent={renderEmptyComponent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
    minHeight: verticalScale(300),
  },
  footerLoader: {
    paddingVertical: verticalScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: verticalScale(60),
    paddingHorizontal: horizontalScale(20),
  },
  emptyTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'DMSans-Bold',
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Regular',
    textAlign: 'center',
    lineHeight: verticalScale(20),
  },
});
