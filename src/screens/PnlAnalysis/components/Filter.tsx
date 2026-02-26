import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

type FilterProps<T> = {
  activeFilter: T;
  setActiveFilter: (filter: T) => void;
  filters: T[];
};

const Filter = <T,>({
  activeFilter,
  setActiveFilter,
  filters,
}: FilterProps<T>) => {
  return (
    <View style={styles.container}>
      {filters.map((filter, index) => (
        <FilterItem
          key={index}
          title={filter}
          isActive={activeFilter === filter}
          onPress={() => setActiveFilter(filter)}
        />
      ))}
    </View>
  );
};

export default Filter;

type FilterItemProps<T> = {
  title: T;
  isActive: boolean;
  onPress: () => void;
};

const FilterItem = <T,>({ title, isActive, onPress }: FilterItemProps<T>) => {
  const { t } = useTranslation();
  const color = isActive ? COLORS.cyan : COLORS.white60;
  const backgroundColor = isActive ? COLORS.cyan10 : COLORS.white5;
  const borderColor = COLORS.cyan40;
  const borderWidth = isActive ? 1 : 0;

  const filterItemStyle = useMemo(() => {
    return {
      backgroundColor,
      borderColor,
      borderWidth,
    };
  }, [backgroundColor, borderColor, borderWidth]);

  const filterTextStyle = useMemo(() => {
    return {
      color,
    };
  }, [color]);

  return (
    <Pressable onPress={onPress} style={[styles.filterItem, filterItemStyle]}>
      <Text style={[styles.filterText, filterTextStyle]}>
        {t(`pnlAnalysis.filters.${title}`)}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  filterText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white60,
  },
  filterItem: {
    paddingVertical: verticalScale(7.5),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(38),
  },
});
