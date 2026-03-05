import React from 'react';
import { StyleSheet, View } from 'react-native';
import { moderateScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import { useTerminalStore } from '../../store/terminalStore';
import { TERMINAL_FILTER_ITEMS } from '../../services/terminalModule.service';
import FilterItem from './FilterItem';

const TerminalFilter = () => {
  const activeModule = useTerminalStore(state => state.activeModule);
  const setActiveModule = useTerminalStore(state => state.setActiveModule);

  return (
    <View style={styles.container}>
      {TERMINAL_FILTER_ITEMS.map(item => (
        <FilterItem
          key={item.id}
          item={item}
          active={activeModule === item.id}
          onPress={() => setActiveModule(item.id)}
        />
      ))}
    </View>
  );
};

export default React.memo(TerminalFilter);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
});
