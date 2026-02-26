import React from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { OtpInput } from 'react-native-otp-entry';
import { ForgotPasswordParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { formatMMSS } from '../../../utils/time';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { sharedStyles, fpSharedStyles } from '../shared/styles';
import styles from './styles';
import { useFPOtp } from './hooks/useFPOtp';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPOtp'>;

const FPOtpScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const {
    email,
    setCode,
    isFilled,
    error,
    loading,
    remaining,
    resending,
    onFilled,
    onSubmit,
    handleResend,
    clearError,
  } = useFPOtp();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View
      style={[
        sharedStyles.container,
        { backgroundColor: theme.colors.background, paddingTop: insets.top },
      ]}
    >
      <ScrollView
        contentContainerStyle={[
          sharedStyles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, verticalScale(30)) },
        ]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader
          onPress={goBack}
          title={t('forgotPasswordFlow.otp.header')}
        />
        <Text style={sharedStyles.subtitle}>
          {t('forgotPasswordFlow.otp.subtitle', { email })}
        </Text>

        <Spacer height={verticalScale(40)} />

        <OtpInput
          numberOfDigits={4}
          autoFocus
          type="numeric"
          theme={{
            pinCodeContainerStyle: styles.pinCodeContainer,
            pinCodeTextStyle: styles.pinCodeText,
            filledPinCodeContainerStyle: {
              borderWidth: moderateScale(1),
              borderColor: error ? COLORS.error : COLORS.cyan20,
              backgroundColor: error ? COLORS.error10 : COLORS.white5,
            },
            focusedPinCodeContainerStyle: styles.pinCodeContainer,
            focusStickStyle: { backgroundColor: COLORS.white },
          }}
          onFilled={onFilled}
          onTextChange={text => {
            setCode(text);
            clearError();
          }}
        />

        {loading && (
          <View style={fpSharedStyles.verifyingContainer}>
            <Text style={fpSharedStyles.verifyingText}>
              {t('forgotPasswordFlow.otp.verifying')}
            </Text>
          </View>
        )}

        {error && (
          <View
            style={[
              sharedStyles.errorContainer,
              fpSharedStyles.errorContainerCenter,
            ]}
          >
            <Icon name="danger" size={16} />
            <Text style={sharedStyles.errorText}>{t(error)}</Text>
          </View>
        )}

        <Spacer height={verticalScale(32)} />

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>
            {t(
              resending
                ? 'forgotPasswordFlow.otp.resendedText'
                : 'forgotPasswordFlow.otp.resendText',
            )}
          </Text>
          {remaining > 0 ? (
            <Text style={styles.resendTimer}>{formatMMSS(remaining)}</Text>
          ) : (
            <Text style={styles.resendLink} onPress={handleResend}>
              {t('forgotPasswordFlow.otp.resend')}
            </Text>
          )}
        </View>
      </ScrollView>

      <View
        style={[
          sharedStyles.bottomContainer,
          {
            backgroundColor: theme.colors.background,
            paddingBottom:
              (Platform.OS === 'ios' ? keyboardHeight : 0) ||
              Math.max(insets.bottom, verticalScale(16)),
          },
        ]}
      >
        <Button
          label={t('forgotPasswordFlow.otp.button')}
          onPress={onSubmit}
          loading={loading}
          color={
            isFilled
              ? [COLORS.cyan, COLORS.dark2]
              : [COLORS.cyan10, COLORS.white40]
          }
          style={[fpSharedStyles.buttonStyle, fpSharedStyles.buttonTextStyle]}
        />
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default FPOtpScreen;
