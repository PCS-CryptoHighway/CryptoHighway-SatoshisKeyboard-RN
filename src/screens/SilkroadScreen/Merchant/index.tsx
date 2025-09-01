import { useState } from 'react';
import Search from '../../../components/Search';
import { StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../../theme/typography';
import Filter from './Filter';
import ItemList, { ItemCardView } from './ItemList';

const Merchant = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<string>('All');

  return (
    <View style={styles.container}>
      <View style={{ marginBottom: 16 }}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('merchant.title')}
        </Text>
        <Search search={search} onSearch={setSearch} showFilter showSort />
        <Filter
          filter={filter}
          onFilter={setFilter}
          style={{
            marginTop: verticalScale(8),
          }}
        />
      </View>
      <ItemList items={MOCK_ITEMS} />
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

const IMG = 'https://placehold.co/64x64/png';

const MOCK_ITEMS: ItemCardView[] = [
  {
    id: 'item-1',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 1',
    description: 'Description for item 1',
  },
  {
    id: 'item-2',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 2',
    description: 'Description for item 2',
  },
  {
    id: 'item-3',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 3',
    description: 'Description for item 3',
  },
  {
    id: 'item-4',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 4',
    description: 'Description for item 4',
  },
  {
    id: 'item-5',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 5',
    description: 'Description for item 5',
  },
  {
    id: 'item-6',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 6',
    description: 'Description for item 6',
  },
  {
    id: 'item-7',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 7',
    description: 'Description for item 7',
  },
  {
    id: 'item-8',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 8',
    description: 'Description for item 8',
  },
  {
    id: 'item-9',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 9',
    description: 'Description for item 9',
  },
  {
    id: 'item-10',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 10',
    description: 'Description for item 10',
  },
  {
    id: 'item-11',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 11',
    description: 'Description for item 11',
  },
  {
    id: 'item-12',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 12',
    description: 'Description for item 12',
  },
  {
    id: 'item-13',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 13',
    description: 'Description for item 13',
  },
  {
    id: 'item-14',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 14',
    description: 'Description for item 14',
  },
  {
    id: 'item-15',
    image: IMG,
    currency: 'USD',
    amount: '5200',
    name: 'Item 15',
    description: 'Description for item 15',
  },
];
