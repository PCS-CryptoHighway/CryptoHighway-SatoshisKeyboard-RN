import React from 'react';
import { View } from 'react-native';
import { moderateScale } from '../../../../utils/metrics';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { useTerminalStore } from '../../store/terminalStore';
import { TERMINAL_FILTER_ITEMS } from '../../services/terminalModule.service';
import FilterItem from './FilterItem';

const TerminalFilter = () => {
  const styles = useStyles();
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

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    backgroundColor: r('girdi', K.black20),
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
}));
