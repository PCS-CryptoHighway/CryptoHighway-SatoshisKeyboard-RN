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
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { formatMMSS } from '../../../utils/time';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useSharedStyles } from '../shared/styles';
import useStyles from './styles';
import { useRegOtp } from './hooks/useRegOtp';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegOtp'>;

const RegOtpScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const sharedStyles = useSharedStyles();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { email, setCode, isFilled, error, loading, remaining, resending, onFilled, onSubmit, handleResend, clearError } = useRegOtp();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View style={[sharedStyles.container, { backgroundColor: r('zemin', K.black2), paddingTop: insets.top }]}>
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
              borderColor: error ? r('zarar', K.error) : r('vurgu', K.cyan20, 0.2),
              backgroundColor: error ? r('zarar', K.error10, 0.1) : r('girdi', K.white5),
            },
            focusedPinCodeContainerStyle: styles.pinCodeContainer,
            focusStickStyle: { backgroundColor: r('metin', K.white) },
          }}
          onFilled={onFilled}
          onTextChange={text => { setCode(text); clearError(); }}
        />

        {loading && (
          <View style={{ alignItems: 'center', marginTop: verticalScale(16) }}>
            <Text style={{ color: r('solukIkincil', K.white40), fontFamily: 'Inter-Regular', fontSize: moderateScale(13) }}>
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

      <View style={[sharedStyles.bottomContainer, { backgroundColor: r('zemin', K.black2), paddingBottom: (Platform.OS === 'ios' ? keyboardHeight : 0) || Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.otp.button')}
          onPress={onSubmit}
          loading={loading}
          color={isFilled ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)] : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]}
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
