import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import * as yup from 'yup';
import Button from '../../components/Button';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { Input } from '../../components/Auth/Input';
import { useTranslation } from 'react-i18next';
import Password from '../../assets/icons/password.svg';
import Eye from '../../assets/icons/password-eye-open.svg';
import EyeClose from '../../assets/icons/password-eye-close.svg';
import { TYPOGRAPHY } from '../../theme/typography';
import Spacer from '../../components/Spacer';
import { FormError } from '../../components/Auth/FormError';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { resetPassword } from '../../services/auth/auth.service';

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

type ResetPasswordFormProps = {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  identifier: string;
  resetToken?: string;
  onSuccess?: () => void;
};

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  sheetRef: _sheetRef,
  resetToken,
  identifier,
  onSuccess,
}) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'resetpassword' });
  const [secureText, setSecureText] = useState<boolean>(true);
  const [confirmSecureText, setConfirmSecureText] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const r = useRenk();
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
    Keyboard.dismiss();
    setLoading(true);
    const { error } = await resetPassword(
      identifier,
      data.password,
      resetToken ?? '',
    );
    if (error) {
      console.error('[ResetPassword] resetPassword failed', {
        identifier,
        resetToken: !!resetToken,
        error,
      });
      setLoading(false);
      setError('root', { message: t(error.key), type: 'server' });
      return;
    }
    setLoading(false);
    onSuccess?.();
  };

  return (
    <View style={styles.formContainer}>
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value ?? ''}
            onChange={text => {
              onChange(text);
              clearErrors('root');
            }}
            leftIcon={() => (
              <Password
                fill={r('soluk', K.textMutedDark)}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            )}
            rightIcon={
              <Pressable onPress={() => setSecureText(!secureText)}>
                {secureText ? (
                  <Eye
                    fill={r('soluk', K.textMutedDark)}
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : (
                  <EyeClose
                    fill={r('soluk', K.textMutedDark)}
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                )}
              </Pressable>
            }
            placeHolder={t('newpassword')}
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
            value={value ?? ''}
            onChange={text => {
              onChange(text);
              clearErrors('root');
            }}
            leftIcon={() => (
              <Password
                fill={r('soluk', K.textMutedDark)}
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
                    fill={r('soluk', K.textMutedDark)}
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : (
                  <EyeClose
                    fill={r('soluk', K.textMutedDark)}
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                )}
              </Pressable>
            }
            placeHolder={t('newpasswordconfirm')}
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
        color={[r('vurgu', K.surfaceDark), r('vurguUstu', K.white)]}
        loading={loading}
      />
      <Spacer height={22} />
      <View style={{ flexDirection: 'row' }}>
        <Text style={[styles.footer, { color: r('soluk', K.textMutedDark2) }]}>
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
    ...TYPOGRAPHY.caption,
  },
});
