import { useCallback, useEffect, useRef, useState } from 'react';
import { StackActions } from '@react-navigation/native';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';
import {
  preVerifyEmail,
  sendVerificationCode,
} from '../../../../services/auth/auth.service';

export const useRegOtp = () => {
  const { navigation } = useAppNavigation();
  const email = useRegistrationStore(state => state.email);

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

  useEffect(() => {
    sendVerificationCode(email).then(({ error: sendError }) => {
      if (sendError) {
        setError('errors.backend.unknown');
      } else {
        startTimer();
      }
    });
    return () => clearTimer();
  }, [email, startTimer, clearTimer]);

  const onFilled = useCallback(
    async (enteredCode: string) => {
      setLoading(true);
      setError(null);
      try {
        const { error: verifyError } = await preVerifyEmail(email, enteredCode);
        if (verifyError) {
          setError(verifyError.key);
          return;
        }
        navigation.dispatch(StackActions.replace('RegName'));
      } finally {
        setLoading(false);
      }
    },
    [email, navigation],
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
