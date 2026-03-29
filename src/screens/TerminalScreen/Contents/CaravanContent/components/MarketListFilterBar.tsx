import React, { useCallback, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import GradientText from '../../../../../components/GradientText';

export type MarketCategory = 'all' | 'lfa';
export type SortOrder = 'asc' | 'desc';

type MarketListFilterBarProps = {
  category: MarketCategory;
  sortOrder: SortOrder;
  searchQuery: string;
  onCategoryChange: (cat: MarketCategory) => void;
  onSortToggle: () => void;
  onSearchChange: (query: string) => void;
};

const CATEGORIES: { key: MarketCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'lfa', label: 'LFA' },
];

const MarketListFilterBar = ({
  category,
  sortOrder,
  searchQuery,
  onCategoryChange,
  onSortToggle,
  onSearchChange,
}: MarketListFilterBarProps) => {
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSearchToggle = useCallback(() => {
    if (searchOpen) {
      onSearchChange('');
    }
    setSearchOpen(prev => !prev);
  }, [searchOpen, onSearchChange]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* Category tabs */}
        <View style={styles.tabs}>
          {CATEGORIES.map(cat => {
            const focused = category === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => onCategoryChange(cat.key)}
                style={[styles.tab, focused && styles.tabActive]}
              >
                {focused ? (
                  <GradientText
                    color={['#20FFEA', '#B5E3A3']}
                    fontSize={moderateScale(11)}
                    fontFamily="Inter-SemiBold"
                  >
                    {cat.label}
                  </GradientText>
                ) : (
                  <Text style={styles.tabLabel}>{cat.label}</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Right actions */}
        <View style={styles.actions}>
          <Pressable
            style={styles.actionBtn}
            onPress={handleSearchToggle}
          >
            <Text style={[
              styles.actionIcon,
              searchOpen && { color: COLORS.cyan },
            ]}>🔍</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={onSortToggle}>
            <Text style={styles.actionIcon}>
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Search bar */}
      {searchOpen && (
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search items..."
            placeholderTextColor={COLORS.textMutedDark5}
            value={searchQuery}
            onChangeText={onSearchChange}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => onSearchChange('')}>
              <Text style={styles.actionIcon}>✕</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};

export default React.memo(MarketListFilterBar);

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: horizontalScale(16),
    gap: verticalScale(8),
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#00000033',
    borderRadius: moderateScale(8),
    padding: moderateScale(3),
    gap: moderateScale(2),
  },
  tab: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(14),
    borderRadius: moderateScale(6),
  },
  tabActive: {
    backgroundColor: COLORS.cyan10,
  },
  tabLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.white40,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  actionBtn: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(8),
    backgroundColor: '#00000033',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    gap: horizontalScale(8),
  },
  actionIcon: {
    fontSize: moderateScale(14),
    color: COLORS.white40,
  },
  searchIcon: {
    fontSize: moderateScale(12),
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white,
    padding: 0,
  },
});
