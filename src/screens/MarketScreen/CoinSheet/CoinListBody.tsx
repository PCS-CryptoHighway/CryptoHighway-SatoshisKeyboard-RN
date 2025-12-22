import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useListCoin } from '../../../hook/useCoinList';
import { useFavorite } from '../../../hook/favorite/favorite.hook'; // // YENI KISIM
import { CoinCard } from './CoinCard';
import SearchIcon from '../../../assets/icons/search.svg';
import { BinanceTickerMetadata } from '../../../services/binance/binance.types';

type FilterType = 'favorites' | 'all';

export const CoinListBody: React.FC<{ id: string }> = ({ id }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const { favorites, toggleFavorite } = useFavorite(); // // YENI KISIM
  const { list, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useListCoin({
      searchQuery,
      limit: 30,
    });

  const filteredList = useMemo(() => {
    if (activeFilter === 'favorites') {
      return list.filter(coin => favorites.includes(coin.symbol));
    }
    return list;
  }, [list, favorites, activeFilter]);

  const renderItem = ({ item }: { item: BinanceTickerMetadata }) => (
    <CoinCard
      item={item}
      isFavorite={favorites.includes(item.symbol)}
      onToggleFavorite={toggleFavorite}
    />
  );

  const renderHeader = () => (
    <View
      style={[
        styles.headerContainer,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View
        style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}
      >
        <SearchIcon
          width={moderateScale(20)}
          height={moderateScale(20)}
          fill={theme.colors.onBackground}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.onBackground }]}
          placeholder={t('common.search')}
          placeholderTextColor={theme.colors.text.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.filterBar}>
        {(['favorites', 'all'] as const).map(filter => (
          <Pressable
            key={filter}
            onPress={() => setActiveFilter(filter)}
            style={[
              styles.filterTab,
              activeFilter === filter && {
                borderBottomColor: theme.colors.secondary,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color: theme.colors.onBackground,
                  fontFamily:
                    activeFilter === filter ? 'DMSans-Bold' : 'DMSans-Medium',
                },
              ]}
            >
              {t(`coinList.filters.${filter}`)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <BottomSheetFlatList
      data={filteredList}
      keyExtractor={(item: BinanceTickerMetadata) => item.symbol}
      renderItem={renderItem}
      ListHeaderComponent={renderHeader}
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
  headerContainer: {
    paddingBottom: verticalScale(12),
    paddingTop: verticalScale(8),
  },
  searchBar: {
    height: verticalScale(35),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    marginBottom: verticalScale(16),
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: horizontalScale(8),
    fontSize: moderateScale(14),
  },
  filterBar: {
    flexDirection: 'row',
    width: '100%',
    gap: horizontalScale(24),
    paddingHorizontal: horizontalScale(4),
  },
  filterTab: {
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  filterText: {
    fontSize: moderateScale(16),
  },
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
});
