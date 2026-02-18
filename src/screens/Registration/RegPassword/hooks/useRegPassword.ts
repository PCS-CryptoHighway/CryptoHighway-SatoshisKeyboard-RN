import { useCallback, useMemo, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';

export interface PasswordStrength {
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  hasMinLength: boolean;
}

export const checkPasswordStrength = (value: string): PasswordStrength => ({
  hasUppercase: /[A-Z]/.test(value),
  hasLowercase: /[a-z]/.test(value),
  hasNumber: /\d/.test(value),
  hasSpecial: /[^A-Za-z0-9]/.test(value),
  hasMinLength: value.length >= 8,
});

export const useRegPassword = () => {
  const { navigateTo } = useAppNavigation();
  const setPassword = useRegistrationStore(state => state.setPassword);

  const [password, setLocalPassword] = useState('');
  const [secureText, setSecureText] = useState(true);

  const strength = useMemo(() => checkPasswordStrength(password), [password]);
  const isAllValid = Object.values(strength).every(Boolean);

  const toggleSecure = useCallback(() => setSecureText(prev => !prev), []);

  const onSubmit = useCallback(() => {
    if (!isAllValid) return;
    setPassword(password);
    navigateTo('RegAvatar');
  }, [password, isAllValid, setPassword, navigateTo]);

  return { password, setLocalPassword, secureText, toggleSecure, strength, isAllValid, onSubmit };
};
