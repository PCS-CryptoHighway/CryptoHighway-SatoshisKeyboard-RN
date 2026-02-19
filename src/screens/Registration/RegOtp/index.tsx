import React from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { OtpInput } from 'react-native-otp-entry';
import { RegistrationParamList } from '../../../navigations/types';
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
import { sharedStyles } from '../shared/styles';
import styles from './styles';
import { useRegOtp } from './hooks/useRegOtp';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegOtp'>;

const RegOtpScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { email, code, setCode, isFilled, error, loading, remaining, resending, onFilled, onSubmit, handleResend, clearError } = useRegOtp();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View style={[sharedStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.otp.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.otp.subtitle', { email })}</Text>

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
          onTextChange={text => { setCode(text); clearError(); }}
        />

        {loading && (
          <View style={{ alignItems: 'center', marginTop: verticalScale(16) }}>
            <Text style={{ color: COLORS.white40, fontFamily: 'Inter-Regular', fontSize: moderateScale(13) }}>
              {t('registration.otp.verifying')}
            </Text>
          </View>
        )}

        {error && (
          <View style={[sharedStyles.errorContainer, { justifyContent: 'center' }]}>
            <Icon name="danger" size={16} />
            <Text style={sharedStyles.errorText}>{t(error)}</Text>
          </View>
        )}

        <Spacer height={verticalScale(32)} />

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>
            {t(resending ? 'registration.otp.resendedText' : 'registration.otp.resendText')}
          </Text>
          {remaining > 0 ? (
            <Text style={styles.resendTimer}>{formatMMSS(remaining)}</Text>
          ) : (
            <Text style={styles.resendLink} onPress={handleResend}>
              {t('registration.otp.resend')}
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={[sharedStyles.bottomContainer, { backgroundColor: theme.colors.background, paddingBottom: (Platform.OS === 'ios' ? keyboardHeight : 0) || Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.otp.button')}
          onPress={onSubmit}
          loading={loading}
          color={isFilled ? [COLORS.cyan, COLORS.dark2] : [COLORS.cyan10, COLORS.white40]}
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default RegOtpScreen;
