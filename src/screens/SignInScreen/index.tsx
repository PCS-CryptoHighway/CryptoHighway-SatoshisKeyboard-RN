import React, { useCallback } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import { useTranslation } from 'react-i18next';
import BackHeader from '../../components/BackHeader';
import Spacer from '../../components/Spacer';
import Button from '../../components/Button';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { verticalScale, moderateScale } from '../../utils/metrics';
import LoginForm from './components/LoginForm';
import { useLoginForm } from './hooks/useLoginForm';
import { EarlyBirdBanner } from '../../components/Auth/EarlyBirdBanner';
import useStyles from './styles';
import SocialSectionV2 from '../../components/Auth/SocialSectionV2';
import SocialButtonV2 from '../../components/Auth/SocialButtonV2';
import { useAuthApple } from '../../hook/useAuthApple';
import { useAppNavigation } from '../../hooks/useAppNavigation';

type Props = NativeStackScreenProps<AuthParamList, 'SignIn'>;

const SignInScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const apple = useAuthApple();
  const r = useRenk();
  const styles = useStyles();
  const {navigateTo} = useAppNavigation();
  const insets = useSafeAreaInsets();
  const {
    control,
    handleSubmit,
    validationErrors,
    isFormFilled,
    secureText,
    toggleSecure,
    loading,
    formError,
    onSubmit,
    clearFormError,
  } = useLoginForm();

  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.replace('Onboarding');
    }
  }, [navigation]);

  const handleRegister = useCallback(() => {
    // Nested navigation: Registration (Parent) -> RegUsername (Child)
    // "RegUsername" direkt çağrılamaz çünkü RegistrationNavigator henüz mount edilmemiştir.
    // @ts-ignore
    navigateTo('Registration', { screen: 'RegUsername' });
  }, [navigateTo]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: r('zemin', K.black2), paddingTop: insets.top },
      ]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, verticalScale(30)) },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bounces={false}
        showsVerticalScrollIndicator={false}>
        <BackHeader onPress={handleBack} title={t('signin.header')} />
        <Text style={styles.subtitle}>{t('signin.subtitle')}</Text>
        <Spacer height={verticalScale(16)} />

        <EarlyBirdBanner />

        <LoginForm
          control={control}
          validationErrors={validationErrors}
          secureText={secureText}
          toggleSecure={toggleSecure}
          formError={formError}
          clearFormError={clearFormError}
        />

        <Spacer height={verticalScale(16)} />

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{t('common.or')}</Text>
          <View style={styles.dividerLine} />
        </View>

        <Spacer height={verticalScale(16)} />

        {apple.gorunur ? (
          // A-3: Android'de Apple, bayrak açıkken Google'ın yanında (iOS sırası).
          <View style={styles.socialRow}>
            <SocialButtonV2 icon="apple" onPress={apple.handleAppleSignIn} />
            <SocialSectionV2 />
          </View>
        ) : (
          <SocialSectionV2 style={{ justifyContent: 'center' }} />
        )}
      </ScrollView>

      {/* Button ve Footer ScrollView DIŞINDA */}
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      enabled={Platform.OS === 'ios'}
      keyboardVerticalOffset={0}
    >
      <View style={{
        paddingHorizontal: moderateScale(16), // mevcut padding ne ise
        backgroundColor: r('zemin', K.black2),
      }}>
        <Button
          label={t('signin.signin')}
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          color={isFormFilled ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)] : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]}
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />
        <Spacer height={verticalScale(16)} />
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>{t('signin.footer.prefix')}</Text>
          <Text style={styles.footerLink} onPress={handleRegister}>
            {' '}{t('signin.footer.link')}
          </Text>
        </View>
        <Spacer height={verticalScale(16)} />
      </View>
    </KeyboardAvoidingView>
    </View>
  );
};

export default SignInScreen;
