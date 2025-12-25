// src/components/GenericFilter.tsx
import React from 'react';
import { ScrollView, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import FilterCard from '../../TerminalScreen/FilterCard';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

export type FilterItem = {
  id: string;
  name: string;
};

type GenericFilterProps = {
  items: FilterItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  style?: StyleProp<ViewStyle>;
  showAll?: boolean; // Add "All" option automatically
};

const GenericFilter: React.FC<GenericFilterProps> = ({
  items,
  selectedId,
  onSelect,
  style,
  showAll = true,
}) => {
  const filterData = showAll ? [{ id: 'all', name: 'All' }, ...items] : items;

  return (
    <ScrollView
      horizontal
      style={[style, { maxHeight: verticalScale(24) }]}
      contentContainerStyle={styles.content}
      showsHorizontalScrollIndicator={false}
      overScrollMode="never"
    >
      {filterData.map((item, index) => (
        <FilterCard
          key={item.id ?? index}
          filter={item.name}
          focused={item.id === selectedId}
          onFilter={() => onSelect(item.id)}
          style={styles.filterContainer}
        />
      ))}
    </ScrollView>
  );
};

export default React.memo(GenericFilter);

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
