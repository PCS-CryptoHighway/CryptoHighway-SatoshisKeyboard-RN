import { View, Pressable, StyleSheet } from 'react-native';

import {
  moderateScale,
} from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { useState } from 'react';
import { COLORS } from '../../../../theme/colors';

const HeaderToggle = () => {
  const [active, setActive] = useState<'inbox' | 'bank-card'>('inbox');

  const toggleActive = () => {
    setActive(prev => (prev === 'inbox' ? 'bank-card' : 'inbox'));
  };

  return (
    <Pressable onPress={toggleActive}>
      <View style={styles.container}>
        <HeaderButton
          icon="inbox"
          size={32}
          active={active === 'inbox'}
          activeColor={COLORS.white20}
          showBlur={false}
        />
        <HeaderButton
          icon="bank-card"
          size={32}
          active={active === 'bank-card'}
          activeColor={COLORS.white20}
          showBlur={false}
        />
      </View>
    </Pressable>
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
