import { View, Pressable, StyleSheet } from 'react-native';

import {
  moderateScale,
} from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { useState } from 'react';
import { COLORS } from '../../../../theme/colors';

import { useTerminalStore } from '../../../TerminalScreen/store/terminalStore';

const HeaderToggle = () => {
  const appViewMode = useTerminalStore(s => s.appViewMode);
  const setAppViewMode = useTerminalStore(s => s.setAppViewMode);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setAppViewMode('game')}>
        <HeaderButton
          icon="inbox"
          size={32}
          active={appViewMode === 'game'}
          activeColor={COLORS.white20}
          showBlur={false}
          onPress={() => setAppViewMode('game')}
        />
      </Pressable>
      <Pressable onPress={() => setAppViewMode('web')}>
        <HeaderButton
          icon="bank-card"
          size={32}
          active={appViewMode === 'web'}
          activeColor={COLORS.white20}
          showBlur={false}
          onPress={() => setAppViewMode('web')}
        />
      </Pressable>
    </View>
  );
};

export default HeaderToggle;

const styles = StyleSheet.create({
  container: {
    padding: moderateScale(2),
    borderRadius: moderateScale(24),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});
