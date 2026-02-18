import { useCallback, useMemo, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';

export const useRegPassword = () => {
  const { navigateTo } = useAppNavigation();
  const setPassword = useRegistrationStore(state => state.setPassword);

  const [password, setLocalPassword] = useState('');
  const [passwordConfirm, setLocalPasswordConfirm] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [secureTextConfirm, setSecureTextConfirm] = useState(true);

  const isAllValid = useMemo(() => {
    return password.length >= 8 && password === passwordConfirm;
  }, [password, passwordConfirm]);

  const toggleSecure = useCallback(() => setSecureText(prev => !prev), []);
  const toggleSecureConfirm = useCallback(() => setSecureTextConfirm(prev => !prev), []);

  const onSubmit = useCallback(() => {
    if (!isAllValid) return;
    setPassword(password);
    navigateTo('RegAvatar');
  }, [password, isAllValid, setPassword, navigateTo]);

  return { password, setLocalPassword, passwordConfirm, setLocalPasswordConfirm, secureText, toggleSecure, secureTextConfirm, toggleSecureConfirm, isAllValid, onSubmit };
};

