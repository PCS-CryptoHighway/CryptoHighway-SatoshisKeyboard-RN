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

const filterList = ['All', 'MineRift', 'PVPArena', 'MergeFall'];

type FilterProps = {
  filter: string;
  onFilter: (filter: string) => void;
  style?: StyleProp<ViewStyle>;
};

const Filter: React.FC<FilterProps> = ({ filter, onFilter, style }) => {
  return (
    <ScrollView
      horizontal
      style={style}
      contentContainerStyle={styles.content}
      showsHorizontalScrollIndicator={false}
      overScrollMode="never"
    >
      {filterList.map((value, index) => (
        <FilterCard
          key={index}
          filter={value}
          focused={value === filter}
          onFilter={onFilter}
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
