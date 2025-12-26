import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../../theme/typography';
import Filter from './Filter';
import ItemList from './ItemList';
import { useStoreItems } from '../../../hook/terminal/terminal.hook';
import SearchIcon from '../../../assets/icons/search.svg';
import SortIcon from '../../../assets/icons/up-down.svg';

type MerchantProps = {
  isSearchActive: boolean;
  onOpenSearch: () => void;
  onCloseSearch: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
};

const Merchant: React.FC<MerchantProps> = ({
  isSearchActive,
  onOpenSearch,
  onCloseSearch,
  refreshing,
  onRefresh,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [sort, setSort] = useState<'asc' | 'desc'>('asc');

  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (isSearchActive) {
      const timeout = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);

      return () => clearTimeout(timeout);
    }

    searchInputRef.current?.blur();
  }, [isSearchActive]);

  const query = useMemo(
    () => (filter === 'all' ? [] : [{ field: 'item.gameId', value: filter }]),
    [filter],
  );

  const sortParam = useMemo(
    () => [{ field: 'price', order: sort } as const],
    [sort],
  );

  const normalizedSearch = useMemo(() => search.trim() || undefined, [search]);

  const { data, isLoading, isError, fetchNextPage, hasNextPage } =
    useStoreItems({
      query,
      search: normalizedSearch,
      sort: sortParam,
    });

  return (
    <View
      style={[styles.container, isSearchActive && styles.containerSearchActive]}
    >
      <View style={{ marginBottom: 16 }}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('merchant.title')}
        </Text>

        <View style={styles.controlsRow}>
          <View
            style={[
              styles.filterArea,
              isSearchActive && styles.filterAreaHidden,
            ]}
            pointerEvents={isSearchActive ? 'none' : 'auto'}
          >
            <Filter
              filter={filter} // <-- id ('all' veya gameId)
              onFilter={setFilter} // Filter içinden value.id geliyor
              style={styles.filterList}
            />
          </View>

          <View style={styles.iconActions}>
            {!isSearchActive && (
              <TouchableOpacity
                onPress={onOpenSearch}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <SearchIcon
                  width={moderateScale(22)}
                  height={moderateScale(22)}
                  fill={theme.colors.onBackground}
                />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => setSort(prev => (prev === 'asc' ? 'desc' : 'asc'))}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{
                transform: [{ rotate: sort === 'asc' ? '180deg' : '0deg' }],
              }}
            >
              <SortIcon
                width={moderateScale(22)}
                height={moderateScale(22)}
                color={theme.colors.onBackground}
              />
            </TouchableOpacity>
          </View>

          {isSearchActive && (
            <View
              style={[
                styles.searchOverlay,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <SearchIcon
                width={moderateScale(18)}
                height={moderateScale(18)}
                fill={theme.colors.text.muted}
              />
              <TextInput
                ref={searchInputRef}
                value={search}
                onChangeText={setSearch}
                placeholder={t('common.searchPlaceholder')}
                placeholderTextColor={theme.colors.text.muted}
                style={[styles.searchInput, { color: theme.colors.onSurface }]}
                returnKeyType="search"
              />
            </View>
          )}
        </View>
      </View>

      <ItemList
        items={data?.pages.flatMap(p => p.data) ?? []}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isLoading}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />

      {/* İsteğe bağlı: isLoading/isError/Load More UI */}

      {isSearchActive && (
        <Pressable style={styles.backdrop} onPress={onCloseSearch} />
      )}
    </View>
  );
};

export default Merchant;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: verticalScale(35),
    paddingHorizontal: horizontalScale(16),
    width: '100%',
  },
  containerSearchActive: {
    zIndex: 10,
  },
  title: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-SemiBold',
    marginBottom: verticalScale(10),
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    position: 'relative',
    zIndex: 0,
  },
  filterArea: {
    flex: 1,
  },
  filterAreaHidden: {
    opacity: 0,
  },
  filterList: {
    marginTop: 0,
  },
  iconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  searchInput: {
    ...TYPOGRAPHY.bodySmall,
    flex: 1,
    paddingVertical: 0,
  },
  searchOverlay: {
    position: 'absolute',
    left: 0,
    right: horizontalScale(36),
    height: verticalScale(28),
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    zIndex: 6,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
    backgroundColor: 'transparent',
  },
});
