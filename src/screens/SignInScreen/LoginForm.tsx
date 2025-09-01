import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import * as yup from 'yup';
import Button from '../../components/Button';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { Input } from '../../components/Input';
import { useTranslation } from 'react-i18next';
import Email from '../../assets/icons/email.svg';
import Password from '../../assets/icons/password.svg';
import { signInWithPassword } from '../../services/auth/authService';
import { useAuthStore } from '../../store/authStore';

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
  const { t } = useTranslation(undefined, { keyPrefix: 'signin' });
  const setUser = useAuthStore(state => state.setUser);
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
            placeHolder={t('password')}
            secureTextEntry
            error={
              errors.password?.message ? t(errors.password?.message) : undefined
            }
          />
        )}
      />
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
    gap: verticalScale(16),
  },
});
