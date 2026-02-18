import React, { useMemo, useState, useCallback } from 'react';
import { View, TextInput, Text, Pressable, StyleSheet } from 'react-native';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthParamList } from '../../../navigations/types';
import { LoginFormData } from '../hooks/useLoginForm';

interface LoginFormProps {
  control: Control<LoginFormData>;
  validationErrors: FieldErrors<LoginFormData>;
  secureText: boolean;
  toggleSecure: () => void;
  formError: string | null;
  clearFormError: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({
  control,
  validationErrors,
  secureText,
  toggleSecure,
  formError,
  clearFormError,
}) => {
  const { t } = useTranslation();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthParamList>>();

  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);

  const handleEmailFocus = useCallback(() => setFocusedField('email'), []);
  const handlePasswordFocus = useCallback(() => setFocusedField('password'), []);
  const handleBlur = useCallback(() => setFocusedField(null), []);

  const errorMessage = useMemo(() => {
    if (formError) {
      return t(formError);
    }
    if (validationErrors.email?.message) {
      return t(`signin.${validationErrors.email.message}`);
    }
    if (validationErrors.password?.message) {
      return t(`signin.${validationErrors.password.message}`);
    }
    return null;
  }, [formError, validationErrors, t]);

  return (
    <View>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <View style={[styles.inputContainer, focusedField === 'email' && styles.inputFocused, error && styles.inputError]}>
            <Icon name="email" size={20} color='none'/>
            <TextInput
              style={styles.textInput}
              placeholder={t('signin.emailPlaceholder')}
              placeholderTextColor={COLORS.white40}
              value={value ?? ''}
              onChangeText={text => {
                onChange(text);
                clearFormError();
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              onFocus={handleEmailFocus}
              onBlur={handleBlur}
            />
          </View>
        )}
      />

      <View style={styles.inputGap} />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <View style={[styles.inputContainer, focusedField === 'password' && styles.inputFocused, error && styles.inputError]}>
            <Icon name="password" size={20} color='none'/>
            <TextInput
              style={styles.textInput}
              placeholder={t('signin.passwordPlaceholder')}
              placeholderTextColor={COLORS.white40}
              value={value ?? ''}
              onChangeText={text => {
                onChange(text);
                clearFormError();
              }}
              secureTextEntry={secureText}
              onFocus={handlePasswordFocus}
              onBlur={handleBlur}
            />
            <Pressable onPress={toggleSecure} hitSlop={8}>
              <Icon
                name={secureText ? 'password-eye-close' : 'password-eye-open'}
                size={20}
                color='none'
              />
            </Pressable>
          </View>
        )}
      />

      {errorMessage && (
        <View style={styles.errorContainer}>
          <Icon name="danger" size={16}/>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      <View style={styles.forgotRow}>
        <Pressable
        style={styles.forgotRowButton}
          onPress={() =>
            navigation.navigate('ForgotPassword', {
              transition: 'slide_from_right',
            })
          }>
            <Icon name="fish" size={16} color='none'/>
          <Text style={styles.forgotText}>{t('signin.forgotPassword')}</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default React.memo(LoginForm);

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(52),
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(16),
    paddingHorizontal: horizontalScale(16),
    gap: horizontalScale(10),
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputFocused: {
    borderColor: COLORS.white,
  },
  textInput: {
    flex: 1,
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(15),
    color: COLORS.white,
    height: '100%',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    marginTop: verticalScale(12),
  },
  inputError: {
    borderWidth: 2,
    borderColor: COLORS.error,
    backgroundColor: COLORS.error10,
  },
  inputGap: {
    height: verticalScale(12),
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginTop: verticalScale(8),
  },
  forgotRowButton: {
    flexDirection: "row",
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  forgotText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
  errorText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.error,
  },
});

