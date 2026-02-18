import { useCallback, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';
import { checkUsername } from '../../../../services/auth/auth.service';

const USERNAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_.]{2,29}$/;

export const validateUsername = (value: string): { isValid: boolean; errorKey?: string } => {
  if (value.length < 3) return { isValid: false, errorKey: 'registration.username.validation.minLength' };
  if (value.length > 30) return { isValid: false, errorKey: 'registration.username.validation.maxLength' };
  if (!USERNAME_REGEX.test(value)) return { isValid: false, errorKey: 'registration.username.validation.format' };
  return { isValid: true };
};

export const useRegUsername = () => {
  const { navigateTo } = useAppNavigation();
  const setUsername = useRegistrationStore(state => state.setUsername);

  const [username, setLocalUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validation = validateUsername(username);
  const isFilled = validation.isValid;

  const clearError = useCallback(() => setError(null), []);

  const onSubmit = useCallback(async () => {
    const { isValid, errorKey } = validateUsername(username);
    if (!isValid) {
      setError(errorKey ?? 'registration.username.validation.format');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { exists, error: checkError } = await checkUsername(username);
      if (checkError) {
        setError('errors.backend.unknown');
        return;
      }
      if (exists) {
        setError('registration.username.validation.taken');
        return;
      }
      setUsername(username);
      navigateTo('RegPassword');
    } finally {
      setLoading(false);
    }
  }, [username, navigation, setUsername]);

  return { username, setLocalUsername, loading, error, isFilled, clearError, onSubmit };
};
