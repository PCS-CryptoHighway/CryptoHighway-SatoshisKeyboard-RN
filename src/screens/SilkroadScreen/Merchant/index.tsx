import { useMemo, useState } from 'react';
import Search from '../../../components/Search';
import { StyleSheet, Text, View } from 'react-native';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../../theme/typography';
import Filter from './Filter';
import ItemList from './ItemList';
import { useStoreItems } from '../../../hook/silkroad/silkroad.hook';

const Merchant = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all'); // <-- id olarak 'all'
  const [sort, setSort] = useState<'asc' | 'desc'>('desc');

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
    <View style={styles.container}>
      <View style={{ marginBottom: 16 }}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('merchant.title')}
        </Text>

        <Search
          search={search}
          onSearch={setSearch}
          showFilter
          showSort
          onSortPress={() => setSort(prev => (prev === 'asc' ? 'desc' : 'asc'))}
        />

        <Filter
          filter={filter} // <-- id ('all' veya gameId)
          onFilter={setFilter} // Filter içinden value.id geliyor
          style={{ marginTop: verticalScale(8) }}
        />
      </View>

      <ItemList
        items={data?.pages.flatMap(p => p.data) ?? []}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isLoading}
      />

      {/* İsteğe bağlı: isLoading/isError/Load More UI */}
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
  title: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-SemiBold',
    marginBottom: verticalScale(10),
    textAlign: 'center',
  },
});
