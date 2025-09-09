import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as yup from 'yup';
import Button from '../../components/Button';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { Input } from '../../components/Input';
import { useTranslation } from 'react-i18next';
import Email from '../../assets/icons/email.svg';
import Password from '../../assets/icons/password.svg';
import Eye from '../../assets/icons/password-eye-open.svg';
import EyeClose from '../../assets/icons/password-eye-close.svg';
import { signInWithPassword } from '../../services/auth/authService';
import { useAuthStore } from '../../store/authStore';
import CheckBox from '@react-native-community/checkbox';
import { TYPOGRAPHY } from '../../theme/typography';
import Spacer from '../../components/Spacer';
import { FormError } from '../../components/FromError';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';

const schema = yup.object().shape({
  email: yup
    .string()
    .email('validation.email')
    .required('validation.required_email'),
  password: yup.string().required('validation.required_password'),
});

type FormData = {
  email: string;
  password: string;
};

export const LoginForm = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthParamList, 'SignIn'>>();

  const { t } = useTranslation(undefined, { keyPrefix: 'signin' });
  const setUser = useAuthStore(state => state.setUser);
  const [secureText, setSecureText] = useState<boolean>(true);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    clearErrors('root');
    const { user, error } = await signInWithPassword(data.email, data.password);
    if (error) {
      setError('root', {
        type: 'manual',
        message: t(error.key),
      });
    } else if (user) {
      setUser(user);
    } else {
      setError('root', {
        type: 'manual',
        message: t('error.unknown'),
      });
    }
    setLoading(false);
  };

  return (
    <View style={styles.formContainer}>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value}
            onChange={t => {
              onChange(t);
              clearErrors('root');
            }}
            leftIcon={
              <Email
                fill={theme.colors.text.muted}
                width={moderateScale(20)}
                height={moderateScale(20)}
              />
            }
            placeHolder={t('email')}
            error={errors.email?.message ? t(errors.email?.message) : undefined}
          />
        )}
      />
      <Spacer height={verticalScale(16)} />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value}
            onChange={t => {
              onChange(t);
              clearErrors('root');
            }}
            leftIcon={
              <Password
                fill={theme.colors.text.muted}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            }
            rightIcon={
              <Pressable onPress={() => setSecureText(!secureText)}>
                {secureText ? (
                  <Eye
                    fill={theme.colors.text.muted}
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : (
                  <EyeClose
                    fill={theme.colors.text.muted}
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                )}
              </Pressable>
            }
            placeHolder={t('password')}
            secureTextEntry={secureText}
            error={
              errors.password?.message ? t(errors.password?.message) : undefined
            }
          />
        )}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <CheckBox
            value={rememberMe}
            onValueChange={setRememberMe}
            tintColors={{
              false: theme.colors.onBackground,
              true: theme.colors.primary,
            }}
            style={{
              transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
              width: horizontalScale(27),
            }}
          />
          <Text
            style={[
              styles.rememberMeText,
              { color: theme.colors.onBackground },
            ]}
            onPress={() => setRememberMe(!rememberMe)}
          >
            {t('rememberMe')}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            navigation.navigate('ForgotPassword', {
              transition: 'slide_from_right',
            });
          }}
        >
          <Text
            style={[
              styles.forgotPassword,
              { color: theme.colors.onBackground },
            ]}
          >
            {t('forgotPassword')}
          </Text>
        </Pressable>
      </View>
      <Spacer height={verticalScale(16)} />
      {errors.root?.message && (
        <FormError
          style={{
            textAlign: 'center',
            width: '100%',
            marginBottom: verticalScale(4),
          }}
          error={errors.root.message}
        />
      )}
      <Button
        label={t('signin')}
        onPress={handleSubmit(onSubmit)}
        color={[theme.colors.surface, theme.colors.onSurface]}
        loading={loading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
    marginTop: verticalScale(8),
  },
  rememberMeText: {
    ...TYPOGRAPHY.caption,
  },
  forgotPassword: {
    ...TYPOGRAPHY.caption,
    textDecorationLine: 'underline',
  },
});
