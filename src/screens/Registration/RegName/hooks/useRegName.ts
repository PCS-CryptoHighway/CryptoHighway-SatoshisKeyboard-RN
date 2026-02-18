import { useCallback, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';

export const useRegName = () => {
  const { navigateTo } = useAppNavigation();
  const setName = useRegistrationStore(state => state.setName);

  const [name, setLocalName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isFilled = name.trim().length >= 2;

  const clearError = useCallback(() => setError(null), []);

  const onSubmit = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('registration.name.validation.minLength');
      return;
    }
    setName(trimmed);
    navigateTo('RegUsername');
  }, [name, navigateTo, setName]);

  return { name, setLocalName, error, isFilled, clearError, onSubmit };
};
