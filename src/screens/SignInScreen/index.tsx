import React, { useCallback } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import { useTranslation } from 'react-i18next';
import BackHeader from '../../components/BackHeader';
import Spacer from '../../components/Spacer';
import Button from '../../components/Button';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../../utils/metrics';
import LoginForm from './components/LoginForm';
import { useLoginForm } from './hooks/useLoginForm';
import { EarlyBirdBanner } from '../../components/Auth/EarlyBirdBanner';
import styles from './styles';
import SocialSectionV2 from '../../components/Auth/SocialSectionV2';
import SocialButtonV2 from '../../components/Auth/SocialButtonV2';
import { useAuthApple } from '../../hook/useAuthApple';
import { useAppNavigation } from '../../hooks/useAppNavigation';

type Props = NativeStackScreenProps<AuthParamList, 'SignIn'>;

const SignInScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const apple = useAuthApple();
  const { theme } = useTheme();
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
        { backgroundColor: theme.colors.background, paddingTop: insets.top },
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
        backgroundColor: theme.colors.background,
      }}>
        <Button
          label={t('signin.signin')}
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          color={isFormFilled ? [COLORS.cyan, COLORS.dark2] : [COLORS.cyan10, COLORS.white40]}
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
