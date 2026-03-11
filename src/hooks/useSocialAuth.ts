import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useRegistrationStore } from '../store/registrationStore';
import { useAppNavigation } from './useAppNavigation';
import { checkUserExistence, signInWithGoogle } from '../services/auth/auth.service';
import { AppError } from '../utils/error';

export const useSocialAuth = () => {
  const { navigateTo } = useAppNavigation();
  const { setUser, setAuthenticated } = useAuthStore();
  const registrationStore = useRegistrationStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | undefined>(undefined);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(undefined);

      // 1. Firebase ile Google Girişi
      const { user, error: signInError } = await signInWithGoogle();
      if (signInError || !user) {
        throw signInError || new Error('Google sign in failed');
      }

      // 2. Backend'de kullanıcı kontrolü
      const { exists, error: checkError } = await checkUserExistence(user.email!);
      if (checkError) {
        throw checkError;
      }

      if (exists) {
        // 3a. Kullanıcı varsa giriş yap
        setUser(user);
        setAuthenticated(true);
      } else {
        // 3b. Kullanıcı yoksa Kayıt akışına yönlendir
        registrationStore.setIsSocial(true, 'google');
        registrationStore.setPartialData({
          email: user.email || '',
          name: user.displayName || '',
          avatarUrl: user.photoURL || '',
        });

        // İsim varsa direkt kullanıcı adına, yoksa isme yönlendir
        // RegUsername ve RegName, RegistrationNavigator içindedir — nested navigation gerekiyor.
        if (user.displayName) {
          // @ts-ignore
          navigateTo('Registration', { screen: 'RegUsername' });
        } else {
          // @ts-ignore
          navigateTo('Registration', { screen: 'RegName' });
        }
      }
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    handleGoogleSignIn,
    loading,
    error,
  };
};
