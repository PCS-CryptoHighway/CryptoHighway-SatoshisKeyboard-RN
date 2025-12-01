import { yupResolver } from '@hookform/resolvers/yup';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import * as yup from 'yup';
import { Input } from '../../components/Auth/Input';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useTranslation } from 'react-i18next';
import Email from '../../assets/icons/email.svg';
import Person from '../../assets/icons/person.svg';
import { FormError } from '../../components/Auth/FormError';
import Button from '../../components/Button';
import Spacer from '../../components/Spacer';
import { getChannel, isEmailFormatValid } from '../../utils/validation';
import PhoneInput from '../../components/Auth/PhoneInput';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AuthParamList } from '../../navigations/types';
import { checkEmail } from '../../services/auth/auth.service';

const schema = yup.object().shape({
  identifier: yup
    .string()
    .defined()
    .trim()
    .test('identifier-required-or-valid', function (value) {
      const v = (value ?? '').trim();
      const channel = getChannel(v);

      if (v.length === 0) {
        return this.createError({
          path: this.path,
          message:
            channel === 'phone'
              ? 'validation.required_phone'
              : 'validation.required_email',
        });
      }

      if (channel === 'phone') return true;

      if (channel === 'email') {
        if (!isEmailFormatValid(v)) {
          return this.createError({
            path: this.path,
            message: 'validation.email',
          });
        }
        return true;
      }

      return this.createError({
        path: this.path,
        message: 'validation.invalid_identifier',
      });
    }),
  name: yup.string().required('validation.name'),
});

type FormData = {
  identifier: string;
  name: string;
};

export const RegisterForm = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthParamList, 'SignUp'>>();
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'signup' });
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
    clearErrors,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const identifierVal = watch('identifier') ?? '';
  const channel = useMemo(() => getChannel(identifierVal), [identifierVal]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const { exists, error } = await checkEmail(data.identifier);
    if (exists) {
      setError('root', { message: t('errors.auth.emailAlreadyInUse') });
      setLoading(false);
      return;
    }
    navigation.navigate('CreatePassword', {
      transition: 'slide_from_right',
      identifier: data.identifier,
      name: data.name,
    });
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
            leftIcon={() => (
              <Person width={moderateScale(20)} height={moderateScale(20)} />
            )}
            error={errors.name?.message ? t(errors.name?.message) : undefined}
          />
        )}
      />
      <Spacer height={verticalScale(16)} />
      <Controller
        control={control}
        name="identifier"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value}
            onChange={t => {
              onChange(t);
              clearErrors('root');
            }}
            placeHolder={t('identifier')}
            leftIcon={
              channel === 'email'
                ? () => (
                    <Email
                      color={theme.colors.text.muted}
                      width={moderateScale(20)}
                      height={moderateScale(20)}
                    />
                  )
                : focused => <PhoneInput focused={focused} />
            }
            error={
              errors.identifier?.message
                ? t(errors.identifier?.message)
                : undefined
            }
          />
        )}
      />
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
