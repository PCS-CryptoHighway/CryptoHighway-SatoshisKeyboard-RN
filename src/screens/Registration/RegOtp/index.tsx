import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { OtpInput } from 'react-native-otp-entry';
import { RegistrationParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { formatMMSS } from '../../../utils/time';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { sharedStyles } from '../shared/styles';
import styles from './styles';
import { useRegOtp } from './hooks/useRegOtp';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegOtp'>;

const RegOtpScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { email, error, loading, remaining, resending, onFilled, handleResend, clearError } = useRegOtp();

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
        <Text style={[sharedStyles.stepIndicator, { marginTop: verticalScale(4) }]}>{t('registration.stepOf', { step: 2, total: 7 })}</Text>

        <Spacer height={verticalScale(40)} />

        <OtpInput
          numberOfDigits={4}
          autoFocus
          type="numeric"
          theme={{
            pinCodeContainerStyle: styles.pinCodeContainer,
            pinCodeTextStyle: styles.pinCodeText,
            filledPinCodeContainerStyle: {
              borderWidth: moderateScale(1.5),
              borderColor: error ? COLORS.error : COLORS.cyan,
            },
          }}
          onFilled={onFilled}
          onTextChange={() => clearError()}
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
    </View>
  );
};

export default RegOtpScreen;
