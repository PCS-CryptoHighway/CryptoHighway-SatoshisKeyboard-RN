import React, { useState, useMemo, useCallback } from 'react';
import {
  Text,
  View,
  ActivityIndicator,
  Pressable,
  Image,
  TextInput,
  FlatList,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTradePairs } from '../../hook/marketplace/marketplace.hook';
import { ITradePair } from '../../services/marketplace/marketplace.types';
import SearchIcon from '../../assets/icons/search.svg';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useTerminalStore } from '../TerminalScreen/store/terminalStore';
import { sanalKurEtiketi } from '../../sk/para/kurAdi';
import { kurEtiketi } from '../../sk/para/kurAdi';
import { seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';

type QuoteFilter = 'All' | 'USD' | 'Gold';
const QUOTE_FILTERS: QuoteFilter[] = ['All', 'USD', 'Gold'];

const TradePairItem = React.memo(
  ({
    item,
    onPress,
    textColor,
    mutedColor,
    upColor,
    downColor,
  }: {
    item: ITradePair;
    onPress: (pair: ITradePair) => void;
    textColor: string;
    mutedColor: string;
    upColor: string;
    downColor: string;
  }) => {
    const styles = useStyles();
    const priceChange = parseFloat(item.priceChange24h);
    const isPositive = priceChange >= 0;

    const getQuoteLabel = (pair: ITradePair): string => {
      if (pair.quoteAsset === 'USD') return sanalKurEtiketi();
      return pair.quoteItemName || 'ITEM';
    };

    const formatPrice = (price: string | null, quoteAsset: string): string => {
      if (!price) return '-';
      const num = parseFloat(price);

      if (quoteAsset === 'USD') {
        return `$${num.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      }

      return `${num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}G`;
    };

    const formatVolume = (volume: string): string => {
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
            <Text style={[styles.symbolText, { color: textColor }]}>
              {item.baseItemName}/{getQuoteLabel(item)}
            </Text>
            <Text style={[styles.volumeText, { color: mutedColor }]}>
              Vol: {formatVolume(item.volume24h)}
            </Text>
          </View>
        </View>

        <View style={styles.rightSection}>
          <Text style={[styles.priceText, { color: textColor }]}>
            {formatPrice(item.lastPrice, item.quoteAsset)}
          </Text>
          <Text
            style={[
              styles.pnlText,
              { color: isPositive ? upColor : downColor },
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

const TerminalProScreen: React.FC = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { data: pairs, isLoading } = useTradePairs();
  const { navigateTo } = useAppNavigation();
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuoteFilter, setActiveQuoteFilter] =
    useState<QuoteFilter>('All');

  const filteredPairs = useMemo(() => {
    if (!pairs) return [];

    let filtered = pairs;

    if (activeQuoteFilter === 'USD') {
      filtered = filtered.filter(p => p.quoteAsset === 'USD');
    } else if (activeQuoteFilter === 'Gold') {
      filtered = filtered.filter(p => p.quoteAsset !== 'USD');
    }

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
      setSelectedPair(pair);
      navigateTo('TradePairDetailScreen', { pair });
    },
    [navigateTo, setSelectedPair],
  );

  const renderPairItem = useCallback(
    ({ item }: { item: ITradePair }) => (
      <TradePairItem
        item={item}
        onPress={handlePairPress}
        textColor={r('metin', K.white2)}
        mutedColor={r('metinYumusak', K.textMutedDark)}
        upColor={r('kazanc', K.cyan)}
        downColor={r('zarar', K.error)}
      />
    ),
    [handlePairPress, r],
  );

  const renderEmptyComponent = useCallback(() => {
    if (isLoading) {
      return (
        <ActivityIndicator
          style={{ marginTop: 20 }}
          color={r('vurgu', K.cyan)}
        />
      );
    }

    if (searchQuery && filteredPairs.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text
            style={[styles.emptyTitle, { color: r('metin', K.white2) }]}
          >
            {t('marketplace.empty.search.title', 'No Results Found')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: r('metinYumusak', K.textMutedDark) }]}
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
            style={[styles.emptyTitle, { color: r('metin', K.white2) }]}
          >
            {t('marketplace.empty.title', 'No Trading Pairs')}
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: r('metinYumusak', K.textMutedDark) }]}
          >
            {t('marketplace.empty.subtitle', 'No trading pairs available yet.')}
          </Text>
        </View>
      );
    }

    return null;
  }, [
    isLoading,
    searchQuery,
    filteredPairs.length,
    r,
    styles,
    t,
  ]);

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <View
        style={[
          styles.headerContainer,
          { backgroundColor: r('zemin', K.black2) },
        ]}
      >
        <View style={[styles.searchBar, { backgroundColor: r('girdi', K.black20) }]}>
          <SearchIcon
            width={moderateScale(20)}
            height={moderateScale(20)}
            fill={r('metin', K.white2)}
          />
          <TextInput
            style={[styles.searchInput, { color: r('metin', K.white2) }]}
            placeholder={t('common.search', 'Search')}
            placeholderTextColor={r('solukIkincil', K.textMutedDark)}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.filterBar}>
          {QUOTE_FILTERS.map(filter => {
            const isActive = activeQuoteFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveQuoteFilter(filter)}
                style={[
                  styles.filterTab,
                  isActive && { backgroundColor: r('vurgu', K.cyan) },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: isActive ? r('vurguUstu', K.dark) : r('metin', K.white) },
                  ]}
                >
                  {filter === 'All' ? t('marketplace.all', 'All') : kurEtiketi(filter)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredPairs}
        keyExtractor={(item: ITradePair) => item.id}
        renderItem={renderPairItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => (
          <View style={{ height: verticalScale(28) }} />
        )}
        ListEmptyComponent={renderEmptyComponent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default TerminalProScreen;

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
  },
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
    backgroundColor: r('girdi', K.white5),
  },
  filterText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: r('metin', K.white),
  },
  listContent: {
    paddingBottom: verticalScale(40),
    paddingTop: verticalScale(16),
    minHeight: verticalScale(300),
  },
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
    backgroundColor: r('girdi', K.h2A2A3A),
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
}));
