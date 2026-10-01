import { Pressable, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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
  const styles = useStyles();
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
  const r = useRenk();
  const styles = useStyles();
  const color = isActive ? r('vurgu', K.cyan) : r('soluk', K.white60);
  const backgroundColor = isActive
    ? r('vurgu', K.cyan10, 0.1)
    : r('girdi', K.white5);
  const borderColor = r('vurgu', K.cyan40, 0.4);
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

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  filterText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('soluk', K.white60),
  },
  filterItem: {
    paddingVertical: verticalScale(7.5),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(38),
  },
}));
