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
import { ITradePair } from '../../services/marketplace/marketplace.types';
import { SheetAPI } from '../../store/sheetStore';
import SearchIcon from '../../assets/icons/search.svg';
import { COLORS } from '../../theme/colors';
import { kurEtiketi } from '../../sk/para/kurAdi';
import { yumusakParaMi } from '../../sk/para/yumusakPara';
import { p1xKisa, p1xMetni } from '../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';

type Props = {
  id: string;
  onSelect?: (pair: ITradePair) => void;
};

type QuoteFilter = 'All' | 'USD' | 'Gold';
const QUOTE_FILTERS: QuoteFilter[] = ['All', 'USD', 'Gold'];

// Header Component (Extracted for performance & focus stability)
const FilterHeader = React.memo(
  ({
    searchQuery,
    setSearchQuery,
    activeQuoteFilter,
    setActiveQuoteFilter,
  }: {
    searchQuery: string;
    setSearchQuery: (text: string) => void;
    activeQuoteFilter: QuoteFilter;
    setActiveQuoteFilter: (filter: QuoteFilter) => void;
  }) => {
    const { t } = useTranslation();
    const { theme } = useTheme();

    return (
      <View
        style={[
          styles.headerContainer,
          { backgroundColor: COLORS.surface2Active },
        ]}
      >
        {/* Search Bar */}
        <View style={[styles.searchBar, { backgroundColor: COLORS.black20 }]}>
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
                  isActive && { backgroundColor: COLORS.cyan },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    {
                      color: isActive ? COLORS.dark : COLORS.white,
                    },
                  ]}
                >
                  {filter === 'All' ? t('common.all') : kurEtiketi(filter)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  },
);

const TradePairItem = React.memo(
  ({
    item,
    onPress,
    theme,
  }: {
    item: ITradePair;
    onPress: (pair: ITradePair) => void;
    theme: any;
  }) => {
    const { t } = useTranslation();
    const priceChange = parseFloat(item.priceChange24h);
    const isPositive = priceChange >= 0;

    const getQuoteLabel = (pair: ITradePair): string =>
      kurEtiketi(pair.quoteAsset, pair.quoteItemName || 'ITEM');

    const formatPrice = (price: string | null, quoteAsset: string): string => {
      if (!price) return '-';
      // Yumuşak para çifti: fiyat P1X defteridir → sanal $ (÷100, seçili dil).
      if (yumusakParaMi(quoteAsset)) return p1xMetni(price, seciliParaDili());
      const num = parseFloat(price);

      // Otherwise assume it's Gold (or Item)
      return `${num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}G`;
    };

    const formatVolume = (volume: string): string => {
      // Hacim kota cinsinden toplamdır (Server `update24hStats`): yumuşak parada P1X → sanal $.
      if (yumusakParaMi(item.quoteAsset)) return p1xKisa(volume || '0', seciliParaDili());
      const num = parseFloat(volume);
      if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
      if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
      return num.toLocaleString();
    };

    return (
      <Pressable style={styles.pairContainer} onPress={() => onPress(item)}>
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
              {t('terminalPro.volumeLabel', { value: formatVolume(item.volume24h) })}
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
            {yuzdeSabit(priceChange, seciliParaDili())}
          </Text>
        </View>
      </Pressable>
    );
  },
);

export const TradePairListBody: React.FC<Props> = ({ id, onSelect }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: pairs, isLoading } = useTradePairs();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuoteFilter, setActiveQuoteFilter] =
    useState<QuoteFilter>('All');

  // Filter pairs by quote asset and search query
  const filteredPairs = useMemo(() => {
    if (!pairs) return [];

    let filtered = pairs;

    // Filter by quote asset
    if (activeQuoteFilter === 'USD') {
      filtered = filtered.filter(p => yumusakParaMi(p.quoteAsset));
    } else if (activeQuoteFilter === 'Gold') {
      filtered = filtered.filter(p => !yumusakParaMi(p.quoteAsset));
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

  const renderPairItem = useCallback(
    ({ item }: { item: ITradePair }) => {
      return (
        <TradePairItem item={item} onPress={handlePairPress} theme={theme} />
      );
    },
    [handlePairPress, theme],
  );

  // Empty State
  const renderEmptyComponent = useCallback(() => {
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
            {t('terminalPro.noResults')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            {t('terminalPro.noResultsHint')}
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
            {t('terminalPro.noPairsTitle')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            {t('terminalPro.noPairsHint')}
          </Text>
        </View>
      );
    }

    return null;
  }, [isLoading, searchQuery, filteredPairs.length, theme, t]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.surface2Active }}>
      <FilterHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeQuoteFilter={activeQuoteFilter}
        setActiveQuoteFilter={setActiveQuoteFilter}
      />
      <BottomSheetFlatList
        data={filteredPairs}
        keyExtractor={(item: ITradePair) => item.id}
        renderItem={renderPairItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyComponent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={3}
        removeClippedSubviews={true}
        getItemLayout={(data: ITradePair[], index: number) => ({
          length: verticalScale(68), // 40 (height) + 28 (gap)
          offset: verticalScale(68) * index + verticalScale(16), // + 16 (paddingTop)
          index,
        })}
      />
    </View>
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
    height: verticalScale(48),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(16),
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
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(4),
    alignItems: 'center',
  },
  filterTab: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
    borderRadius: verticalScale(12),
    backgroundColor: COLORS.white5,
  },
  filterText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: COLORS.white,
  },

  // List Styles
  listContent: {
    paddingBottom: verticalScale(40),
    paddingTop: verticalScale(16),
    gap: verticalScale(28),
    minHeight: verticalScale(300),
  },

  // Pair Card Styles (CoinCard style)
  pairContainer: {
    height: verticalScale(40),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(16),
  },
  pairIcon: {
    width: verticalScale(40),
    height: verticalScale(40),
    borderRadius: 100,
  },
  pairIconPlaceholder: {
    backgroundColor: '#2a2a3a',
  },
  symbolInfo: {
    flexDirection: 'column',
  },
  symbolText: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
  },
  volumeText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: COLORS.white40,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
  },
  pnlText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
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
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: verticalScale(20),
  },
});
