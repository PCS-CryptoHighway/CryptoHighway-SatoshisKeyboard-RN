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
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { formatMMSS } from '../../../utils/time';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useSharedStyles, useFpSharedStyles } from '../shared/styles';
import useStyles from './styles';
import { useFPOtp } from './hooks/useFPOtp';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPOtp'>;

const FPOtpScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const sharedStyles = useSharedStyles();
  const fpSharedStyles = useFpSharedStyles();
  const insets = useSafeAreaInsets();
  const styles = useStyles();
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
        { backgroundColor: r('zemin', K.black2), paddingTop: insets.top },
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
              borderColor: error ? r('zarar', K.error) : r('vurgu', K.cyan20, 0.2),
              backgroundColor: error ? r('zarar', K.error10, 0.1) : r('girdi', K.white5),
            },
            focusedPinCodeContainerStyle: styles.pinCodeContainer,
            focusStickStyle: { backgroundColor: r('metin', K.white) },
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
            backgroundColor: r('zemin', K.black2),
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
              ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)]
              : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]
          }
          style={[fpSharedStyles.buttonStyle, fpSharedStyles.buttonTextStyle]}
        />
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default FPOtpScreen;
