import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as yup from 'yup';
import Button from '../../components/Button';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { Input } from '../../components/Auth/Input';
import { useTranslation } from 'react-i18next';
import Password from '../../assets/icons/password.svg';
import Eye from '../../assets/icons/password-eye-open.svg';
import EyeClose from '../../assets/icons/password-eye-close.svg';
import Info from '../../assets/icons/info.svg';
import {
  sendVerificationCode,
  signInWithPassword,
  signUpWithPassword,
} from '../../services/auth/auth.service';
import { useAuthStore } from '../../store/authStore';
import { TYPOGRAPHY } from '../../theme/typography';
import Spacer from '../../components/Spacer';
import { FormError } from '../../components/Auth/FormError';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import { getChannel } from '../../utils/validation';

const schema = yup.object({
  password: yup
    .string()
    .required('validation.required_password')
    .matches(/[A-Z]/, 'validation.password_uppercase')
    .matches(/[a-z]/, 'validation.password_lowercase')
    .matches(/\d/, 'validation.password_number')
    .matches(/[^A-Za-z0-9]/, 'validation.password_special'),
  passwordConfirm: yup
    .string()
    .required('validation.required_password_confirm')
    .oneOf([yup.ref('password')], 'validation.password_mismatch'),
});

type FormData = {
  password: string;
  passwordConfirm: string;
};

type CreatePasswordFormProps = {
  identifier: string;
  name: string;
};

export const CreatePasswordForm: React.FC<CreatePasswordFormProps> = ({
  identifier,
  name,
}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthParamList, 'CreatePassword'>>();

  const { t } = useTranslation(undefined, { keyPrefix: 'createpassword' });
  const setUser = useAuthStore(state => state.setUser);
  const [secureText, setSecureText] = useState<boolean>(true);
  const [confirmSecureText, setConfirmSecureText] = useState<boolean>(true);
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
    //const channel = getChannel(identifier);
    const { user, error } = await signUpWithPassword(identifier, data.password);
    if (error) {
      setError('root', { message: t(error.key) });
      setLoading(false);
      return;
    }

    setUser(user);
    const { error: verifyOtpError } = await sendVerificationCode(identifier);

    if (verifyOtpError) {
      setError('root', { message: t(verifyOtpError.key) });
      setLoading(false);
      return;
    }

    clearErrors('root');
    setLoading(false);
    navigation.replace('VerifyOtp', {
      transition: 'slide_from_right',
      identifier,
      name,
      type: 'signup',
    });
  };

  return (
    <View style={styles.formContainer}>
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
            leftIcon={() => (
              <Password
                fill={theme.colors.text.muted}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            )}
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
      <Spacer height={verticalScale(16)} />
      <Controller
        control={control}
        name="passwordConfirm"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value}
            onChange={t => {
              onChange(t);
              clearErrors('root');
            }}
            leftIcon={() => (
              <Password
                fill={theme.colors.text.muted}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            )}
            rightIcon={
              <Pressable
                onPress={() => setConfirmSecureText(!confirmSecureText)}
              >
                {confirmSecureText ? (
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
            placeHolder={t('passwordConfirm')}
            secureTextEntry={confirmSecureText}
            error={
              errors.passwordConfirm?.message
                ? t(errors.passwordConfirm?.message)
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
      <Spacer height={22} />
      <View style={{ flexDirection: 'row' }}>
        <Info
          width={verticalScale(16)}
          height={verticalScale(16)}
          transform={[{ translateY: verticalScale(2) }]}
          color={theme.colors.onBackground}
        />
        <Text style={[styles.footer, { color: theme.colors.onBackground }]}>
          {t('info')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
    marginTop: verticalScale(8),
  },
  footer: {
    ...TYPOGRAPHY.bodySmall,
  },
});
