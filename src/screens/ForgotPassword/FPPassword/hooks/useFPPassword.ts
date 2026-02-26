import { useCallback, useMemo, useState } from 'react';
import { StackActions } from '@react-navigation/native';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useForgotPasswordStore } from '../../../../store/forgotPasswordStore';
import { resetPassword } from '../../../../services/auth/auth.service';

export const useFPPassword = () => {
  const { navigation } = useAppNavigation();
  const email = useForgotPasswordStore(state => state.email);
  const resetToken = useForgotPasswordStore(state => state.resetToken);

  const [password, setLocalPassword] = useState('');
  const [passwordConfirm, setLocalPasswordConfirm] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [secureTextConfirm, setSecureTextConfirm] = useState(true);
  const [loading, setLoading] = useState(false);

  const isAllValid = useMemo(() => {
    return password.length >= 8 && password === passwordConfirm;
  }, [password, passwordConfirm]);

  const toggleSecure = useCallback(() => setSecureText(prev => !prev), []);
  const toggleSecureConfirm = useCallback(
    () => setSecureTextConfirm(prev => !prev),
    [],
  );

  const onSubmit = useCallback(async () => {
    if (!isAllValid) return;
    setLoading(true);
    try {
      const { error } = await resetPassword(email, password, resetToken);
      if (error) {
        navigation.dispatch(
          StackActions.replace('FPResult', { success: false }),
        );
        return;
      }
      navigation.dispatch(StackActions.replace('FPResult', { success: true }));
    } catch {
      navigation.dispatch(StackActions.replace('FPResult', { success: false }));
    } finally {
      setLoading(false);
    }
  }, [password, isAllValid, email, resetToken, navigation]);

  return {
    password,
    setLocalPassword,
    passwordConfirm,
    setLocalPasswordConfirm,
    secureText,
    toggleSecure,
    secureTextConfirm,
    toggleSecureConfirm,
    isAllValid,
    loading,
    onSubmit,
  };
};
