import { View, Pressable } from 'react-native';

import {
  moderateScale,
} from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { useState } from 'react';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

import { useTerminalStore } from '../../../TerminalScreen/store/terminalStore';

const HeaderToggle = () => {
  const r = useRenk();
  const styles = useStyles();
  const appViewMode = useTerminalStore(s => s.appViewMode);
  const setAppViewMode = useTerminalStore(s => s.setAppViewMode);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setAppViewMode('game')}>
        <HeaderButton
          icon="inbox"
          size={28}
          active={appViewMode === 'game'}
          activeColor={r('vurgu', K.white20, 0.2)}
          showBlur={false}
          onPress={() => setAppViewMode('game')}
        />
      </Pressable>
      <Pressable onPress={() => setAppViewMode('web')}>
        <HeaderButton
          icon="bank-card"
          size={28}
          active={appViewMode === 'web'}
          activeColor={r('vurgu', K.white20, 0.2)}
          showBlur={false}
          onPress={() => setAppViewMode('web')}
        />
      </Pressable>
    </View>
  );
};

export default HeaderToggle;

const useStyles = ekranStili(r => ({
  container: {
    padding: moderateScale(2),
    borderRadius: moderateScale(24),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: r('girdi', K.aFFFFFF_10),
  },
}));
