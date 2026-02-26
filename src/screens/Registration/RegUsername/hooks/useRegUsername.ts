import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [loading, _setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);
  const [checking, setChecking] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const validation = validateUsername(username);
  const isFilled = validation.isValid && isAvailable;

  const clearError = useCallback(() => setError(null), []);

  // Debounced username availability check
  useEffect(() => {
    setIsAvailable(false);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const { isValid } = validateUsername(username);
    if (!isValid) {
      setChecking(false);
      return;
    }

    setChecking(true);

    debounceRef.current = setTimeout(async () => {
      try {
        const { exists, error: checkError } = await checkUsername(username);
        if (checkError) {
          setError('errors.backend.unknown');
          setIsAvailable(false);
          return;
        }
        if (exists) {
          setError('registration.username.validation.taken');
          setIsAvailable(false);
        } else {
          setError(null);
          setIsAvailable(true);
        }
      } finally {
        setChecking(false);
      }
    }, 500);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [username]);

  const isSocial = useRegistrationStore(state => state.isSocial);

  const onSubmit = useCallback(() => {
    if (!isAvailable) return;
    setUsername(username);
    if (isSocial) {
        navigateTo('RegAvatar');
    } else {
        navigateTo('RegPassword');
    }
  }, [username, isAvailable, navigateTo, setUsername, isSocial]);

  return { username, setLocalUsername, loading, error, isFilled, isAvailable, checking, clearError, onSubmit };
};
