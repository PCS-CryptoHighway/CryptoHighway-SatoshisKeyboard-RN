import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { horizontalScale, moderateScale, verticalScale, dokunmaPayi } from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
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

const CATEGORIES: { key: MarketCategory; label?: string }[] = [
  { key: 'all' },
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
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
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
                hitSlop={dokunmaPayi(30)}
                key={cat.key}
                onPress={() => onCategoryChange(cat.key)}
                style={[styles.tab, focused && styles.tabActive]}
              >
                {focused ? (
                  <GradientText
                    color={[r('vurgu', K.cyan), r('vurgu', K.hB5E3A3)]}
                    fontSize={moderateScale(11)}
                    fontFamily="Inter-SemiBold"
                  >
                    {cat.label ?? t('common.all')}
                  </GradientText>
                ) : (
                  <Text style={styles.tabLabel}>{cat.label ?? t('common.all')}</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Right actions */}
        <View style={styles.actions}>
          <Pressable
            hitSlop={dokunmaPayi(moderateScale(32), moderateScale(32))}
            style={styles.actionBtn}
            onPress={handleSearchToggle}
          >
            <Text style={[
              styles.actionIcon,
              searchOpen && { color: r('vurgu', K.cyan) },
            ]}>🔍</Text>
          </Pressable>
          <Pressable hitSlop={dokunmaPayi(moderateScale(32), moderateScale(32))} style={styles.actionBtn} onPress={onSortToggle}>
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
            placeholder={t('caravan.searchItems')}
            placeholderTextColor={r('solukIkincil', K.textMutedDark5)}
            value={searchQuery}
            onChangeText={onSearchChange}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable hitSlop={dokunmaPayi(20, 20)} onPress={() => onSearchChange('')}>
              <Text style={styles.actionIcon}>✕</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};

export default React.memo(MarketListFilterBar);

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('girdi', K.black20),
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
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  tabLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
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
    backgroundColor: r('girdi', K.black20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: r('kart', K.cardBg),
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    gap: horizontalScale(8),
  },
  actionIcon: {
    fontSize: moderateScale(14),
    color: r('solukIkincil', K.white40),
  },
  searchIcon: {
    fontSize: moderateScale(12),
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('metin', K.white),
    padding: 0,
  },
}));
