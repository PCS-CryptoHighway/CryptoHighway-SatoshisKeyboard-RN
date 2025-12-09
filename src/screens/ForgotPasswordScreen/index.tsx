import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import AppContainer from '../../components/AppContainer';
import { Keyboard, Text, TouchableWithoutFeedback, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { Controller, useForm } from 'react-hook-form';
import { Input } from '../../components/Auth/Input';
import Email from '../../assets/icons/email.svg';
import * as yup from 'yup';
import { useMemo, useRef, useState } from 'react';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import AuthFooter from '../../components/Auth/AuthFooter';
import Button from '../../components/Button';
import Spacer from '../../components/Spacer';
import styles from './styles';
import BackHeader from '../../components/BackHeader';
import ForgotPasswordBottomSheet from './ForgotPasswordBottomSheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { getChannel, isEmailFormatValid } from '../../utils/validation';
import PhoneInput from '../../components/Auth/PhoneInput';
import { sendVerificationCode } from '../../services/auth/auth.service';

type ForgotPasswordProps = NativeStackScreenProps<
  AuthParamList,
  'ForgotPassword'
>;

const schema = yup.object({
  identifier: yup
    .string()
    .defined()
    .trim()
    .test('identifier-required-or-valid', function (value) {
      const v = (value ?? '').trim();
      const channel = getChannel(v);

      // Boşsa, kanala göre required mesajı
      if (v.length === 0) {
        return this.createError({
          path: this.path,
          message:
            channel === 'phone'
              ? 'validation.required_phone'
              : 'validation.required_email',
        });
      }

      // Heuristiğe göre phone ise geçer
      if (channel === 'phone') return true;

      // Email ise geçerli format bekle
      if (channel === 'email') {
        if (!isEmailFormatValid(v)) {
          return this.createError({
            path: this.path,
            message: 'validation.email',
          });
        }
        return true;
      }

      // Ne email ne phone: genel invalid
      return this.createError({
        path: this.path,
        message: 'validation.invalid_identifier',
      });
    }),
});

type FormData = {
  identifier: string;
};

const ForgotPasswordScreen: React.FC<ForgotPasswordProps> = ({
  navigation,
}) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'forgotPassword' });
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    reValidateMode: 'onSubmit',
  });

  const identifierVal = watch('identifier') ?? '';
  const channel = useMemo(() => getChannel(identifierVal), [identifierVal]);

  const sheetRef = useRef<BottomSheetModal>(null);
  const [submittedIdentifier, setSubmittedIdentifier] = useState('');

  const onSubmit = async (data: FormData) => {
    Keyboard.dismiss();
    setLoading(true);
    try {
      await sendVerificationCode(data.identifier);
      setSubmittedIdentifier(data.identifier);
      sheetRef.current?.present();
      setTimeout(() => {
        sheetRef.current?.dismiss();
        navigation.navigate('VerifyOtp', {
          identifier: data.identifier,
          type: 'reset-password',
          transition: 'slide_from_right',
        });
      }, 3000);
    } catch (error) {
      console.error('[ForgotPassword] sendVerificationCode failed', {
        identifier: data.identifier,
        error,
      });
      setError('identifier', {
        type: 'manual',
        message: t('error.generic'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback
      onPress={() => Keyboard.dismiss()}
      accessible={false}
      style={{ flex: 1 }}
    >
      <AppContainer paddingHorizontal={horizontalScale(24)}>
        <BackHeader onPress={navigation.goBack} />
        <View style={styles.container}>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            {t('title')}
          </Text>
          <Spacer height={verticalScale(22)} />
          <Text style={[styles.subtitle, { color: theme.colors.onBackground }]}>
            {t('subtitle')}
          </Text>
          <Spacer height={verticalScale(40)} />
          <Controller
            control={control}
            name="identifier"
            render={({ field: { onChange, value } }) => (
              <Input
                value={value}
                onChange={t => {
                  onChange(t);
                  clearErrors(['identifier']);
                }}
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
                placeHolder={t('label')}
                error={
                  errors.identifier?.message
                    ? t(errors.identifier?.message)
                    : undefined
                }
              />
            )}
          />
          <Spacer height={verticalScale(42)} />
          <Button
            label={t('button')}
            onPress={handleSubmit(onSubmit)}
            color={[theme.colors.surface, theme.colors.onSurface]}
            loading={loading}
          />
        </View>
        <AuthFooter
          label={t('footer.prefix')}
          link={t('footer.link')}
          onPress={() => {
            navigation.goBack();
          }}
        />
        <ForgotPasswordBottomSheet
          email={submittedIdentifier}
          ref={sheetRef}
          onClose={() => {
            sheetRef.current?.dismiss();
          }}
        />
      </AppContainer>
    </TouchableWithoutFeedback>
  );
};

export default ForgotPasswordScreen;
