import React, { useState, useMemo, useCallback } from 'react';
import {
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Image,
  TextInput,
} from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTradePairs } from '../../hook/marketplace/marketplace.hook';
import {
  ITradePair,
  TradeQuoteAsset,
} from '../../services/marketplace/marketplace.types';
import { SheetAPI } from '../../store/sheetStore';
import SearchIcon from '../../assets/icons/search.svg';
import { COLORS } from '../../theme/colors';

type Props = {
  id: string;
  onSelect?: (pair: ITradePair) => void;
};

type QuoteFilter = 'ALL' | TradeQuoteAsset;
const QUOTE_FILTERS: QuoteFilter[] = ['ALL', 'USD', 'ITEM'];

export const TradePairListBody: React.FC<Props> = ({ id, onSelect }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: pairs, isLoading, refetch } = useTradePairs();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuoteFilter, setActiveQuoteFilter] =
    useState<QuoteFilter>('ALL');

  // Filter pairs by quote asset and search query
  const filteredPairs = useMemo(() => {
    if (!pairs) return [];

    let filtered = pairs;

    // Filter by quote asset
    if (activeQuoteFilter !== 'ALL') {
      filtered = filtered.filter(p => p.quoteAsset === activeQuoteFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        p =>
          p.baseItemName.toLowerCase().includes(query) ||
          (p.quoteItemName && p.quoteItemName.toLowerCase().includes(query)),
      );
    }

    return filtered;
  }, [pairs, activeQuoteFilter, searchQuery]);

  const handlePairPress = useCallback(
    (pair: ITradePair) => {
      onSelect?.(pair);
      SheetAPI.close(id);
    },
    [id, onSelect],
  );

  const getQuoteLabel = (pair: ITradePair): string => {
    if (pair.quoteAsset === 'USD') return 'USD';
    return pair.quoteItemName || 'ITEM';
  };

  const formatPrice = (price: string | null, quoteAsset: string): string => {
    if (!price) return '-';
    const num = parseFloat(price);

    // If quote asset is USD, format as currency
    if (quoteAsset === 'USD') {
      return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    }

    // Otherwise assume it's Gold (or Item)
    return `${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}G`;
  };

  const formatVolume = (volume: string): string => {
    const num = parseFloat(volume);
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  // Header Component (CoinListHeader style)
  const Header = () => (
    <View
      style={[
        styles.headerContainer,
        { backgroundColor: COLORS.surface2Active },
      ]}
    >
      {/* Search Bar */}
      <View
        style={[styles.searchBar, { backgroundColor: COLORS.surface2Active }]}
      >
        <SearchIcon
          width={moderateScale(20)}
          height={moderateScale(20)}
          fill={theme.colors.onBackground}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.onBackground }]}
          placeholder={t('common.search', 'Search')}
          placeholderTextColor={theme.colors.text.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      {/* Quote Filter Tabs */}
      <View style={styles.filterBar}>
        {QUOTE_FILTERS.map(filter => {
          const isActive = activeQuoteFilter === filter;
          return (
            <Pressable
              key={filter}
              onPress={() => setActiveQuoteFilter(filter)}
              style={[
                styles.filterTab,
                isActive && { borderBottomColor: theme.colors.secondary },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: theme.colors.onBackground,
                    fontFamily: isActive ? 'DMSans-Bold' : 'DMSans-Medium',
                  },
                ]}
              >
                {filter === 'ALL' ? t('marketplace.all', 'All') : filter}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  // Pair Card (CoinCard style)
  const renderPairItem = ({ item }: { item: ITradePair }) => {
    const priceChange = parseFloat(item.priceChange24h);
    const isPositive = priceChange >= 0;

    return (
      <Pressable
        style={styles.pairContainer}
        onPress={() => handlePairPress(item)}
      >
        <View style={styles.leftSection}>
          {item.baseItemImageUrl ? (
            <Image
              source={{ uri: item.baseItemImageUrl }}
              style={styles.pairIcon}
            />
          ) : (
            <View style={[styles.pairIcon, styles.pairIconPlaceholder]} />
          )}
          <View style={styles.symbolInfo}>
            <Text
              style={[styles.symbolText, { color: theme.colors.onBackground }]}
            >
              {item.baseItemName}/{getQuoteLabel(item)}
            </Text>
            <Text
              style={[styles.volumeText, { color: theme.colors.text.muted }]}
            >
              Vol: {formatVolume(item.volume24h)}
            </Text>
          </View>
        </View>

        <View style={styles.rightSection}>
          <Text
            style={[styles.priceText, { color: theme.colors.onBackground }]}
          >
            {formatPrice(item.lastPrice, item.quoteAsset)}
          </Text>
          <Text
            style={[
              styles.pnlText,
              { color: isPositive ? theme.colors.primary : theme.colors.error },
            ]}
          >
            {isPositive ? '+' : ''}
            {priceChange.toFixed(2)}%
          </Text>
        </View>
      </Pressable>
    );
  };

  // Empty State
  const renderEmptyComponent = () => {
    if (isLoading) {
      return (
        <ActivityIndicator
          style={{ marginTop: 20 }}
          color={theme.colors.primary}
        />
      );
    }

    if (searchQuery && filteredPairs.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text
            style={[styles.emptyTitle, { color: theme.colors.onBackground }]}
          >
            {t('marketplace.empty.search.title', 'No Results Found')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            {t(
              'marketplace.empty.search.subtitle',
              'Try searching for a different pair.',
            )}
          </Text>
        </View>
      );
    }

    if (filteredPairs.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text
            style={[styles.emptyTitle, { color: theme.colors.onBackground }]}
          >
            {t('marketplace.empty.title', 'No Trading Pairs')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            {t('marketplace.empty.subtitle', 'No trading pairs available yet.')}
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <BottomSheetFlatList
      data={filteredPairs}
      keyExtractor={(item: ITradePair) => item.id}
      renderItem={renderPairItem}
      ListHeaderComponent={Header}
      stickyHeaderIndices={[0]}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={renderEmptyComponent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  // Header Styles (CoinListHeader style)
  headerContainer: {
    paddingBottom: verticalScale(12),
    paddingTop: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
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
    alignItems: 'center',
  },
  filterTab: {
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  filterText: {
    fontSize: moderateScale(16),
  },

  // List Styles
  listContent: {
    paddingBottom: verticalScale(40),
    minHeight: verticalScale(300),
  },

  // Pair Card Styles (CoinCard style)
  pairContainer: {
    height: verticalScale(48),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  pairIcon: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
  },
  pairIconPlaceholder: {
    backgroundColor: '#2a2a3a',
  },
  symbolInfo: {
    flexDirection: 'column',
  },
  symbolText: {
    fontSize: moderateScale(13),
    fontFamily: 'DMSans-Bold',
  },
  volumeText: {
    fontSize: moderateScale(10),
    fontFamily: 'DMSans-Medium',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: moderateScale(13),
    fontFamily: 'DMSans-Bold',
  },
  pnlText: {
    fontSize: moderateScale(11),
    fontFamily: 'DMSans-Medium',
  },

  // Empty State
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
