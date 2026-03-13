import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import SearchIcon from '../../../../assets/icons/search.svg';
import { COLORS } from '../../../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { ITradePair } from '../../../../services/marketplace/marketplace.types';
import {
  QUOTE_FILTERS,
} from './services/merchantProContent.service';
import { useMerchantProContentController } from './hooks/useMerchantProContentController';
import TradePairItem from './components/TradePairItem';
import MerchantProEmptyState from './components/MerchantProEmptyState';

const MerchantProContent = () => {
  const { theme } = useTheme();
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
        textColor={theme.colors.onBackground}
        mutedColor={theme.colors.text.muted}
        upColor={theme.colors.primary}
        downColor={theme.colors.error}
      />
    ),
    [handlePairPress, theme.colors.error, theme.colors.onBackground, theme.colors.primary, theme.colors.text.muted],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background2 }]}> 
      <View style={styles.headerContainer}>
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

        <View style={styles.filterBar}>
          {QUOTE_FILTERS.map(filter => {
            const active = activeQuoteFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => handleFilterChange(filter)}
                style={[styles.filterTab, active && { backgroundColor: COLORS.cyan }]}
              >
                <Text style={[styles.filterText, { color: active ? COLORS.dark : COLORS.white }]}>
                  {filter === 'All' ? t('marketplace.all', 'All') : filter}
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

const styles = StyleSheet.create({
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
    backgroundColor: COLORS.white5,
  },
  filterText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: COLORS.white,
  },
  listContent: {
    paddingBottom: verticalScale(40),
    paddingTop: verticalScale(16),
    minHeight: verticalScale(300),
  },
});
