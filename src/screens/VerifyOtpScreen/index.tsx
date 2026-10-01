import { View, Text } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import AppContainer from '../../components/AppContainer';
import BackHeader from '../../components/BackHeader';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import useStyles from './styles';
import Spacer from '../../components/Spacer';
import Button from '../../components/Button';
import { useTranslation } from 'react-i18next';
import { OtpInput } from 'react-native-otp-entry';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { FormError } from '../../components/Auth/FormError';
import { formatMMSS } from '../../utils/time';
import {
  confirmation,
  sendVerificationCode,
} from '../../services/auth/auth.service';

type VerifyOtpScreenProps = NativeStackScreenProps<AuthParamList, 'VerifyOtp'>;

const VerifyOtpScreen: React.FC<VerifyOtpScreenProps> = ({
  navigation,
  route,
}) => {
  const { identifier, type, name } = route.params;
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation(undefined, { keyPrefix: 'verifyOtp' });

  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<boolean>(false);
  const [remaining, setRemaining] = useState<number>(0);
  const [resending, setResending] = useState<boolean>(false);
  const [resetToken, setResetToken] = useState<string>();

  // RN için doğru interval tipi: NodeJS.Timer yerine ReturnType<typeof setInterval>
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    setResending(true);
    setRemaining(60);
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearTimer();
          setResending(false); // süre bitince tekrar Resend aktif
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    // unmount temizliği
    return () => clearTimer();
  }, []);

  const handleResend = async () => {
    try {
      setError(undefined);
      await sendVerificationCode(identifier);
      startTimer();
      setSuccess(false);
    } catch (e: any) {
      console.error('[VerifyOtp] resend failed', {
        identifier,
        type,
        error: e,
      });
      setError(t('errors.backend.unknown'));
      setResending(false);
      clearTimer();
    }
  };

  const handleContinue = () => {
    if (type === 'signup') {
      navigation.replace('Storyboard', {
        transition: 'slide_from_right',
        name,
      });
    } else if (type === 'reset-password') {
      navigation.replace('ResetPassword', {
        transition: 'slide_from_right',
        identifier,
        resetToken,
      });
    }
  };

  const verifyOtp = async (code: string) => {
    const { error: errorConfirmation, resetToken: resetTokenConfirmation } =
      await confirmation(identifier, code, type);
    if (errorConfirmation) {
      console.error('[VerifyOtp] confirmation failed', {
        identifier,
        type,
        error: errorConfirmation,
      });
      setError(t(errorConfirmation.key));
      return;
    }
    setSuccess(true);
    setResetToken(resetTokenConfirmation);
  };

  return (
    <AppContainer paddingHorizontal={horizontalScale(24)}>
      <BackHeader onPress={navigation.goBack} />
      <View style={styles.container}>
        <Text style={[styles.title, { color: r('metin', K.white2) }]}>
          {t('title')}
        </Text>

        <Spacer height={verticalScale(22)} />
        <Text style={[styles.subtitle, { color: r('metin', K.white2) }]}>
          {t('subtitle')}{' '}
          <Text
            style={[
              styles.subtitle,
              {
                color: r('metin', K.white2),
                fontFamily: 'Inter-SemiBold',
              },
            ]}
          >
            {identifier}
          </Text>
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
              borderWidth: moderateScale(1.5),
              borderColor: error ? r('zarar', K.error) : r('vurgu', K.primary),
              borderBottomColor: error ? r('zarar', K.error) : r('vurgu', K.primary),
            },
          }}
          onFilled={(code: string) => verifyOtp(code)}
          onTextChange={() => {
            if (success) {
              setSuccess(false);
            }
            setError(undefined);
          }}
        />

        <Spacer height={verticalScale(26)} />
        {error && (
          <FormError
            style={{
              textAlign: 'center',
              width: '100%',
              fontSize: moderateScale(16),
            }}
            error={error}
          />
        )}

        <Spacer height={verticalScale(28)} />
        <Button
          label={t('button')}
          onPress={handleContinue}
          color={[r('vurgu', K.surfaceDark), r('vurguUstu', K.white)]}
          style={[
            {
              opacity: success ? 1 : 0,
              pointerEvents: success ? 'auto' : 'none',
            },
          ]}
        />

        <Spacer height={verticalScale(16)} />
        {/* Resend satırı */}
        <View
          style={{
            flexDirection: 'row',
            gap: horizontalScale(8),
            justifyContent: 'center', // yatayda ortala
            alignItems: 'center', // dikey hizayı koru
            width: '100%',
          }}
        >
          <Text
            style={[
              styles.resendText,
              { fontFamily: resending ? 'Inter-SemiBold' : 'Inter-Regular' },
            ]}
          >
            {t(resending ? 'resendedText' : 'resendText')}
          </Text>

          {remaining > 0 ? (
            <Text
              style={[
                styles.resendTime,
                { fontFamily: 'Inter-SemiBold', color: r('vurgu', K.primary) },
              ]}
            >
              {formatMMSS(remaining)}
            </Text>
          ) : (
            <Text
              style={[
                styles.resendTime,
                {
                  fontFamily: 'Inter-SemiBold',
                  color: r('vurgu', K.primary),
                },
              ]}
              onPress={handleResend} // gerçekten çağır
            >
              {t('resend')}
            </Text>
          )}
        </View>
      </View>
    </AppContainer>
  );
};

export default VerifyOtpScreen;
