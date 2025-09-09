import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import AppContainer from '../../components/AppContainer';
import {
  BackHandler,
  Keyboard,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { Controller, useForm } from 'react-hook-form';
import { Input } from '../../components/Input';
import Email from '../../assets/icons/email.svg';
import * as yup from 'yup';
import { useRef, useState } from 'react';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import AuthFooter from '../../components/AuthFooter';
import Button from '../../components/Button';
import Spacer from '../../components/Spacer';
import styles from './styles';
import BackHeader from '../../components/BackHeader';
import ForgotPasswordBottomSheet from './ForgotPasswordBottomSheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

type ForgotPasswordProps = NativeStackScreenProps<
  AuthParamList,
  'ForgotPassword'
>;

const schema = yup.object().shape({
  email: yup
    .string()
    .email('validation.email')
    .required('validation.required_email'),
});

type FormData = {
  email: string;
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
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const sheetRef = useRef<BottomSheetModal>(null);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const onSubmit = (data: FormData) => {
    console.log('Send Code Tıklanıyor');
    setSubmittedEmail(data.email);
    sheetRef.current?.present(); // aç
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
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
                placeHolder={t('label')}
                error={
                  errors.email?.message ? t(errors.email?.message) : undefined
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
          email={submittedEmail}
          ref={sheetRef}
          onClose={() => sheetRef.current?.dismiss()}
        />
      </AppContainer>
    </TouchableWithoutFeedback>
  );
};

export default ForgotPasswordScreen;
