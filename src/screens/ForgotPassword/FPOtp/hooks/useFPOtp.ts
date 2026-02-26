import { useCallback, useEffect, useRef, useState } from 'react';
import { StackActions } from '@react-navigation/native';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useForgotPasswordStore } from '../../../../store/forgotPasswordStore';
import {
  confirmation,
  sendVerificationCode,
} from '../../../../services/auth/auth.service';

export const useFPOtp = () => {
  const { navigation } = useAppNavigation();
  const email = useForgotPasswordStore(state => state.email);
  const setResetToken = useForgotPasswordStore(state => state.setResetToken);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [resending, setResending] = useState(false);
  const isFilled = code.length === 4;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    setResending(true);
    setRemaining(60);
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearTimer();
          setResending(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer]);

  // E-posta ekranında zaten kod gönderildi, sadece timer başlat
  useEffect(() => {
    startTimer();
    return () => clearTimer();
  }, [startTimer, clearTimer]);

  const onFilled = useCallback(
    async (filledCode: string) => {
      setLoading(true);
      setError(null);
      try {
        const { error: verifyError, resetToken } = await confirmation(
          email,
          filledCode,
          'reset-password',
        );
        if (verifyError) {
          setError(verifyError.key);
          return;
        }
        if (resetToken) {
          setResetToken(resetToken);
        }
        navigation.dispatch(StackActions.replace('FPPassword'));
      } finally {
        setLoading(false);
      }
    },
    [email, navigation, setResetToken],
  );

  const handleResend = useCallback(async () => {
    setError(null);
    const { error: sendError } = await sendVerificationCode(email);
    if (sendError) {
      setError('errors.backend.unknown');
      return;
    }
    startTimer();
  }, [email, startTimer]);

  const clearError = useCallback(() => setError(null), []);

  const onSubmit = useCallback(() => {
    if (isFilled) onFilled(code);
  }, [isFilled, code, onFilled]);

  return {
    email,
    code,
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
  };
};
