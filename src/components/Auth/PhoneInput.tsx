import { View, Text, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { string } from 'yup';
import { IMAGES } from '../../constants/images';
import CountryFlag from 'react-native-country-flag';
import { horizontalScale, moderateScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import { COLORS } from '../../theme/colors';
import Spacer from '../Spacer';

interface IPhone {
  prefix: string;
  code: string;
}

const PhoneInput: React.FC<{ focused: boolean }> = ({ focused }) => {
  const [phone, setPhone] = useState<IPhone>({
    code: 'tr',
    prefix: '+90',
  });
  return (
    <View
      style={[
        styles.container,
        { borderColor: focused ? COLORS.primary : COLORS.textMutedDark },
      ]}
    >
      <CountryFlag isoCode={phone.code} size={moderateScale(15)} />
      <Spacer width={horizontalScale(4)} />
      <Text style={[styles.text, { color: COLORS.textMutedDark }]}>
        {phone.prefix}
      </Text>
      <Spacer width={horizontalScale(10)} />
    </View>
  );
};

export default PhoneInput;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRightWidth: 1,
    borderColor: COLORS.white,
    height: '100%',
    alignItems: 'center',
  },
  text: {
    ...TYPOGRAPHY.bodySmall,
  },
});
