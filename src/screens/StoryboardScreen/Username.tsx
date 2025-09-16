import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../utils/metrics';
import Spacer from '../../components/Spacer';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

type UsernameProps = {
  value?: string;
  onChange: (text: string) => void;
};

const MAX_LEN = 20;

const Username: React.FC<UsernameProps> = ({ value, onChange }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'storyboard.username' });
  const { theme } = useTheme();

  const handleChange = (txt: string) => {
    if (txt.includes(' ')) {
      // Boşlukları tamamen yok et
      const noSpace = txt.replace(/ /g, '').slice(0, MAX_LEN);

      // Yalnızca boşluk eklenmişse (başka değişiklik yoksa) hiç set etme → sıfır etki
      if (noSpace === value) return;

      // Boşluk içeren paste vb. durumlarda boşluksuz halini set et
      onChange(noSpace);
      return;
    }
    // Normal akış: boşluk yoksa direkt set et (max len güvence)
    onChange(txt.slice(0, MAX_LEN));
  };

  return (
    <View style={styles.container}>
      <Spacer height={verticalScale(140)} />
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('title')}
      </Text>
      <Spacer height={verticalScale(24)} />
      <TextInput
        value={value}
        onChangeText={txt => handleChange(txt)}
        maxLength={MAX_LEN}
        style={[styles.input, { color: theme.colors.primary }]}
        autoCapitalize="none"
        underlineColorAndroid="transparent"
        autoFocus
      />
    </View>
  );
};

export default Username;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(10),
  },
  title: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(24),
  },
  input: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(32),
    textDecorationLine: 'underline',
  },
  counter: {
    marginTop: verticalScale(8),
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
});
