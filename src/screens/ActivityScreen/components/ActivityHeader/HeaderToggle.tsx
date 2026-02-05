import { View } from 'react-native';
import BlurBackground from '../../../../components/BlurBackground';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { useState } from 'react';
import { COLORS } from '../../../../theme/colors';

const HeaderToggle = () => {
  const [active, setActive] = useState<'inbox' | 'bank-card'>('inbox');
  return (
    <BlurBackground
      height={verticalScale(36)}
      width={horizontalScale(80)}
      borderRadius={moderateScale(24)}
      contentStyle={{ flexDirection: 'row' }}
      blurType="light"
      blurAmount={1}
    >
      <HeaderButton
        icon="inbox"
        onPress={() => setActive('inbox')}
        active={active === 'inbox'}
        activeColor={COLORS.white20}
        showBlur={false}
      />
      <HeaderButton
        icon="bank-card"
        onPress={() => setActive('bank-card')}
        active={active === 'bank-card'}
        activeColor={COLORS.white20}
        showBlur={false}
      />
    </BlurBackground>
  );
};

export default HeaderToggle;
