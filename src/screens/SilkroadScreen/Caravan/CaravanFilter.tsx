import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import FilterCard from '../FilterCard';
import { moderateScale } from '../../../utils/metrics';

type CaravanFilterProps = {
  filter: string;
  onFilter: (filter: string) => void;
  style?: StyleProp<ViewStyle>;
};

const CaravanFilter: React.FC<CaravanFilterProps> = ({
  filter,
  onFilter,
  style,
}) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <FilterCard
        filter="GOLD"
        focused={filter === 'GOLD'}
        onFilter={onFilter}
        style={{
          borderTopLeftRadius: 2,
          borderBottomLeftRadius: 2,
        }}
      />
      <FilterCard
        filter="USD"
        focused={filter === 'USD'}
        onFilter={onFilter}
        style={{
          borderRightWidth: 1,
          borderLeftWidth: 1,
          borderRightColor: theme.colors.surfaceVariant,
          borderLeftColor: theme.colors.surfaceVariant,
        }}
      />
      <FilterCard
        filter="Items"
        focused={filter === 'Items'}
        onFilter={onFilter}
        style={{
          borderTopRightRadius: 2,
          borderBottomRightRadius: 2,
        }}
      />
    </View>
  );
};

export default React.memo(CaravanFilter);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: moderateScale(2),
  },
});
