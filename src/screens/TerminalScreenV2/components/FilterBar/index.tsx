import React from 'react';
import { StyleSheet, View } from 'react-native';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import { useTerminalStore, FilterType } from '../../store/terminalStore';
import FilterItem from './FilterItem';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TerminalTabParamList } from '../../../../navigations/types';

const FILTER_KEYS: FilterType[] = ['merchants', 'time', 'camel'];

const FilterBar = () => {
  const navigation =
    useNavigation<BottomTabNavigationProp<TerminalTabParamList>>();
  const activeFilter = useTerminalStore(s => s.activeFilter);
  const setActiveFilter = useTerminalStore(s => s.setActiveFilter);

  const handleFilterPress = (key: FilterType) => {
    if (key === 'camel') {
      // Camel filter goes to old TerminalScreen
      navigation.navigate('OldTerminal');
    } else {
      setActiveFilter(key);
    }
  };

  return (
    <View style={styles.container}>
      {FILTER_KEYS.map(key => (
        <FilterItem
          key={key}
          label={key}
          isActive={activeFilter === key}
          onPress={() => handleFilterPress(key)}
        />
      ))}
    </View>
  );
};

export default FilterBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface2,
    borderRadius: moderateScale(12),
    padding: moderateScale(2.5),
    height: verticalScale(33),
    borderWidth: 1,
    borderColor: COLORS.white + '1A',
  },
});
