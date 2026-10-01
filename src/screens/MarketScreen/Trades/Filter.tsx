import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import styles from './styles';

type FilterProps = {
  value: 'positions' | 'orders' | 'trades';
  onChange: (value: 'positions' | 'orders' | 'trades') => void;
};

const FILTER_ITEMS: FilterProps['value'][] = ['positions', 'orders', 'trades'];

const Filter: React.FC<FilterProps> = ({ value, onChange }) => {
  return (
    <View style={styles.filterContainer}>
      {FILTER_ITEMS.map(item => (
        <FilterItem
          key={item}
          value={item}
          onChange={onChange}
          focused={value === item}
        />
      ))}
    </View>
  );
};

type FilterItemProps = FilterProps & {
  focused: boolean;
};

const FilterItem = ({ value, onChange, focused }: FilterItemProps) => {
  const r = useRenk();
  const { t } = useTranslation();
  return (
    <Pressable
      style={[
        styles.filterItem,
        {
          borderBottomWidth: focused ? 2 : 0,
          borderBottomColor: r('vurgu', K.secondary),
        },
      ]}
      onPress={() => onChange(value)}
    >
      <Text
        style={[
          styles.filterText,
          {
            fontFamily: focused ? 'Inter-Bold' : 'Inter-Medium',
            color: r('metin', K.white2),
          },
        ]}
      >
        {t(`trades.filter.${value}`)}
      </Text>
    </Pressable>
  );
};

export default Filter;
