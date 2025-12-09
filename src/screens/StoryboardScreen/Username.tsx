import React, { useEffect, useMemo } from 'react';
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
  onValidChange?: (isValid: boolean) => void;
  serverError?: string;
};

const MIN_LEN = 3;
const MAX_LEN = 30;
const USERNAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_.]*$/;

export const validateUsername = (
  username: string,
): { isValid: boolean; error?: string } => {
  if (!username || username.length === 0) {
    return { isValid: false };
  }
  if (username.length < MIN_LEN) {
    return {
      isValid: false,
      error: `Username must be at least ${MIN_LEN} characters`,
    };
  }
  if (username.length > MAX_LEN) {
    return {
      isValid: false,
      error: `Username must be at most ${MAX_LEN} characters`,
    };
  }
  if (!USERNAME_REGEX.test(username)) {
    return {
      isValid: false,
      error:
        'Username must start with a letter and can only contain letters, numbers, underscores, and dots',
    };
  }
  return { isValid: true };
};

const Username: React.FC<UsernameProps> = ({
  value,
  onChange,
  onValidChange,
  serverError,
}) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'storyboard.username' });
  const { theme } = useTheme();

  const validation = useMemo(() => validateUsername(value ?? ''), [value]);

  useEffect(() => {
    onValidChange?.(validation.isValid);
  }, [validation.isValid, onValidChange]);

  const handleChange = (txt: string) => {
    // Boşlukları otomatik kaldır
    const noSpace = txt.replace(/ /g, '').slice(0, MAX_LEN);
    onChange(noSpace);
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
      {validation.error && (
        <>
          <Spacer height={verticalScale(8)} />
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {validation.error}
          </Text>
        </>
      )}
      {!validation.error && serverError && (
        <>
          <Spacer height={verticalScale(8)} />
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {serverError}
          </Text>
        </>
      )}
      <Spacer height={verticalScale(4)} />
      <Text style={[styles.counter, { color: theme.colors.onSurfaceVariant }]}>
        {value?.length ?? 0}/{MAX_LEN}
      </Text>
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
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  errorText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
});
