import React from 'react';
import {
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import FilterCard from '../FilterCard';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useGames } from '../../../hook/game/game.hook';

type FilterProps = {
  filter: string;
  onFilter: (filter: string) => void;
  style?: StyleProp<ViewStyle>;
};

const Filter: React.FC<FilterProps> = ({ filter, onFilter, style }) => {
  const { data } = useGames();

  const filterData = [{ name: 'All', id: 'all' }, ...(data ?? [])];

  return (
    <ScrollView
      horizontal
      style={style}
      contentContainerStyle={styles.content}
      showsHorizontalScrollIndicator={false}
      overScrollMode="never"
    >
      {filterData.map((value, index) => (
        <FilterCard
          key={value.id ?? index}
          filter={value.name}
          focused={value.id === filter}
          onFilter={() => onFilter(value.id)}
          style={styles.filterContainer}
        />
      ))}
    </ScrollView>
  );
};

export default React.memo(Filter);

const styles = StyleSheet.create({
  content: {
    gap: horizontalScale(4),
  },
  filterContainer: {
    height: verticalScale(24),
    width: horizontalScale(95),
    borderRadius: moderateScale(4),
  },
});
