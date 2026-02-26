import { useCallback, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useForgotPasswordStore } from '../../../../store/forgotPasswordStore';
import {
  checkUserExistence,
  sendVerificationCode,
} from '../../../../services/auth/auth.service';
import { isEmailFormatValid } from '../../../../utils/validation';

export const useFPEmail = () => {
  const { navigateTo } = useAppNavigation();
  const setEmail = useForgotPasswordStore(state => state.setEmail);

  const [email, setLocalEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFilled = email.trim().length > 0 && isEmailFormatValid(email.trim());

  const clearError = useCallback(() => setError(null), []);

  const onSubmit = useCallback(async () => {
    const trimmed = email.trim();
    if (!isEmailFormatValid(trimmed)) {
      setError('forgotPasswordFlow.email.validation.invalid');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // 1) Kullanıcının var olup olmadığını kontrol et
      const { exists, error: checkError } = await checkUserExistence(trimmed);
      if (checkError) {
        setError('errors.backend.unknown');
        return;
      }
      if (!exists) {
        setError('forgotPasswordFlow.email.validation.notFound');
        return;
      }

      // 2) Doğrulama kodu gönder
      const { error: sendError } = await sendVerificationCode(trimmed);
      if (sendError) {
        setError('errors.backend.unknown');
        return;
      }

      setEmail(trimmed);
      navigateTo('FPOtp');
    } finally {
      setLoading(false);
    }
  }, [email, navigateTo, setEmail]);

  return {
    email,
    setLocalEmail,
    loading,
    error,
    isFilled,
    clearError,
    onSubmit,
  };
};
