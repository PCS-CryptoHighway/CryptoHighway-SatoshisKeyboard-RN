import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as yup from 'yup';
import auth, { EmailAuthProvider } from '@react-native-firebase/auth';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../../components/Button';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../../utils/metrics';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { Input } from '../../../../components/Auth/Input';
import Password from '../../../../assets/icons/password.svg';
import Eye from '../../../../assets/icons/password-eye-open.svg';
import EyeClose from '../../../../assets/icons/password-eye-close.svg';
import Spacer from '../../../../components/Spacer';
import { FormError } from '../../../../components/Auth/FormError';
import { SheetAPI } from '../../../../store/sheetStore';
import { changePassword } from '../../../../services/auth/auth.service';
import { TYPOGRAPHY } from '../../../../theme/typography';
import { IMAGES } from '../../../../constants/images';
import { useAuthStore } from '../../../../store/authStore';

const schema = yup.object({
  oldPassword: yup.string().required('validation.required_old_password'),
  password: yup
    .string()
    .required('validation.required_password')
    .notOneOf([yup.ref('oldPassword')], 'validation.password_same_as_old')
    .matches(/[A-Z]/, 'validation.password_uppercase')
    .matches(/[a-z]/, 'validation.password_lowercase')
    .matches(/\d/, 'validation.password_number')
    .matches(/[^A-Za-z0-9]/, 'validation.password_special'),
  passwordConfirm: yup
    .string()
    .required('validation.required_password_confirm')
    .oneOf([yup.ref('password')], 'validation.password_mismatch'),
});

type FormData = yup.InferType<typeof schema>;

interface ChangePasswordSheetBodyProps {
  id: string;
}

const ChangePasswordSheetBody: React.FC<ChangePasswordSheetBodyProps> = ({
  id,
}) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'changepassword' });
  const r = useRenk();
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);
  const [oldSecure, setOldSecure] = useState(true);
  const [newSecure, setNewSecure] = useState(true);
  const [confirmSecure, setConfirmSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    Keyboard.dismiss();
    setLoading(true);
    clearErrors('root');

    const user = auth().currentUser;

    if (!user || !user.email) {
      setLoading(false);
      setError('root', { message: 'auth.user_not_found' });
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        data.oldPassword,
      );
      await user.reauthenticateWithCredential(credential);

      await changePassword(data.password);

      SheetAPI.close(id);

      SheetAPI.open(
        'notice',
        {
          title: t('success_title'),
          message: t('success_message'),
          icon: (
            <Image
              source={IMAGES.success}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
        },
        {
          onClose: async () => {
            await auth().signOut();
            setAuthenticated(false);
          },
        },
      );
    } catch (err: any) {
      console.error('[ChangePassword] Error:', err);

      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/wrong-password'
      ) {
        setError('oldPassword', { message: 'validation.wrong_old_password' });
      } else if (err.code === 'auth/requires-recent-login') {
        setError('root', { message: 'auth.requires_recent_login' });
      } else {
        setError('root', { message: 'common.unknown_error' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: r('metin', K.white2) }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(8)} />
        <Text style={[styles.subtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
          {t('subtitle')}
        </Text>
      </View>

      <Spacer height={verticalScale(24)} />

      <Controller
        control={control}
        name="oldPassword"
        render={({ field: { onChange, value } }) => (
          <Input
            value={value ?? ''}
            onChange={text => {
              onChange(text);
              clearErrors('root');
              clearErrors('oldPassword');
            }}
            placeHolder={t('old_password')}
            secureTextEntry={oldSecure}
            leftIcon={() => (
              <Password
                fill={r('soluk', K.textMutedDark)}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            )}
            rightIcon={
              <Pressable onPress={() => setOldSecure(!oldSecure)}>
                {oldSecure ? (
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
            error={
              errors.oldPassword?.message
                ? t(errors.oldPassword?.message)
                : undefined
            }
          />
        )}
      />

      <Spacer height={verticalScale(16)} />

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
            placeHolder={t('new_password')}
            secureTextEntry={newSecure}
            leftIcon={() => (
              <Password
                fill={r('soluk', K.textMutedDark)}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            )}
            rightIcon={
              <Pressable onPress={() => setNewSecure(!newSecure)}>
                {newSecure ? (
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
            placeHolder={t('confirm_password')}
            secureTextEntry={confirmSecure}
            leftIcon={() => (
              <Password
                fill={r('soluk', K.textMutedDark)}
                width={moderateScale(24)}
                height={moderateScale(24)}
              />
            )}
            rightIcon={
              <Pressable onPress={() => setConfirmSecure(!confirmSecure)}>
                {confirmSecure ? (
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
        <FormError style={styles.error} error={t(errors.root.message)} />
      )}

      <Spacer height={verticalScale(8)} />

      <Button
        label={t('button_update')}
        onPress={handleSubmit(onSubmit)}
        color={[r('vurgu', K.cyan), r('vurguUstu', K.surfaceDark)]}
        loading={loading}
      />

      <Spacer height={verticalScale(20)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: verticalScale(20),
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(20),
    width: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  title: {
    ...TYPOGRAPHY.title,
    textAlign: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
  error: {
    textAlign: 'center',
    width: '100%',
    marginBottom: verticalScale(4),
  },
  noticeIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
  },
});

export default ChangePasswordSheetBody;
