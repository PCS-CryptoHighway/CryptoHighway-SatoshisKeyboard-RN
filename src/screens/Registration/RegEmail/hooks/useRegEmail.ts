import { useCallback, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';
import { checkEmail } from '../../../../services/auth/auth.service';
import { isEmailFormatValid } from '../../../../utils/validation';

export const useRegEmail = () => {
  const { navigateTo } = useAppNavigation();
  const setEmail = useRegistrationStore(state => state.setEmail);

  const [email, setLocalEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFilled = email.trim().length > 0 && isEmailFormatValid(email.trim());

  const clearError = useCallback(() => setError(null), []);

  const onSubmit = useCallback(async () => {
    const trimmed = email.trim();
    if (!isEmailFormatValid(trimmed)) {
      setError('registration.email.validation.invalid');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { exists, error: checkError } = await checkEmail(trimmed);
      if (checkError) {
        setError('errors.backend.unknown');
        return;
      }
      if (exists) {
        setError('registration.email.validation.alreadyExists');
        return;
      }
      setEmail(trimmed);
      navigateTo('RegOtp');
    } finally {
      setLoading(false);
    }
  }, [email, navigation, setEmail]);

  return { email, setLocalEmail, loading, error, isFilled, clearError, onSubmit };
};
