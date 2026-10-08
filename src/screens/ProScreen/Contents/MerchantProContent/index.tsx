import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import SearchIcon from '../../../../assets/icons/search.svg';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { kurEtiketi } from '../../../../sk/para/kurAdi';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { ITradePair } from '../../../../services/marketplace/marketplace.types';
import {
  QUOTE_FILTERS,
} from './services/merchantProContent.service';
import { useMerchantProContentController } from './hooks/useMerchantProContentController';
import TradePairItem from './components/TradePairItem';
import MerchantProEmptyState from './components/MerchantProEmptyState';

const MerchantProContent = () => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();
  const {
    searchQuery,
    activeQuoteFilter,
    filteredPairs,
    isLoading,
    setSearchQuery,
    handleFilterChange,
    handlePairPress,
  } = useMerchantProContentController();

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

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}> 
      <View style={styles.headerContainer}>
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
            const active = activeQuoteFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => handleFilterChange(filter)}
                style={[styles.filterTab, active && { backgroundColor: r('vurgu', K.cyan) }]}
              >
                <Text style={[styles.filterText, { color: active ? r('vurguUstu', K.dark) : r('metin', K.white) }]}>
                  {filter === 'All' ? t('common.all') : kurEtiketi(filter)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredPairs}
        keyExtractor={item => item.id}
        renderItem={renderPairItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: verticalScale(28) }} />}
        ListEmptyComponent={
          <MerchantProEmptyState
            loading={isLoading}
            hasQuery={searchQuery.trim().length > 0}
          />
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default React.memo(MerchantProContent);

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    marginTop: verticalScale(8),
  },
  headerContainer: {
    paddingBottom: verticalScale(12),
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
}));
