import { useCallback } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useForgotPasswordStore } from '../../../../store/forgotPasswordStore';

export const useFPResult = (_success: boolean) => {
  const { navigateTo } = useAppNavigation();
  const clear = useForgotPasswordStore(state => state.clear);

  const onPress = useCallback(() => {
    clear();
    navigateTo('SignIn');
  }, [clear, navigateTo]);

  return { onPress };
};
