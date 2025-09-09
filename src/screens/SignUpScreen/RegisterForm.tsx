import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import * as yup from 'yup';
import { Input } from '../../components/Input';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useTranslation } from 'react-i18next';
import Email from '../../assets/icons/email.svg';
import Person from '../../assets/icons/person.svg';
import { FormError } from '../../components/FromError';
import Button from '../../components/Button';
import Spacer from '../../components/Spacer';

const schema = yup.object().shape({
  email: yup
    .string()
    .email('validation.email')
    .required('validation.required_email'),
  name: yup.string().required('validation.name'),
});

type FormData = {
  email: string;
  name: string;
};

export const RegisterForm = () => {
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'signup' });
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
    setLoading(false);
  };

  return (
    <View style={styles.formContainer}>
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value}
            onChange={t => {
              onChange(t);
              clearErrors('root');
            }}
            placeHolder={t('name')}
            leftIcon={
              <Person width={moderateScale(20)} height={moderateScale(20)} />
            }
            error={errors.name?.message}
          />
        )}
      />
      <Spacer height={verticalScale(16)} />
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
            placeHolder={t('email')}
            leftIcon={
              <Email
                fill={theme.colors.text.muted}
                width={moderateScale(20)}
                height={moderateScale(20)}
              />
            }
            error={errors.email?.message}
          />
        )}
      />
      <Spacer height={verticalScale(16)} />
      {errors.root?.message && <FormError error={errors.root.message} />}
      <Button
        label={t('button')}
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
});
