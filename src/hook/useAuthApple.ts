import { useState } from 'react';
import { Platform } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { useRegistrationStore } from '../store/registrationStore';
import { APPLE_OAUTH_BAYRAGI, useFlag } from '../store/flagsStore';
import { useAppNavigation } from '../hooks/useAppNavigation';
import {
  checkUserExistence,
  signInWithApple,
} from '../services/auth/auth.service';
import { AppError } from '../utils/error';

/**
 * Apple ile giriş — Android (A-3 · plan B3).
 *
 * Akış Google'ınkiyle (`hooks/useSocialAuth.ts`) birebir aynıdır: Firebase
 * girişi → sunucuda kullanıcı var mı → varsa içeri, yoksa kayıt akışı. Aynı
 * Apple hesabı iPhone'da açıldıysa Firebase aynı uid'i verir, yani aynı Gold.
 *
 * `gorunur` KAPALI DOĞAR: yalnız Android'de ve `SK_APPLE_OAUTH_ENABLED`
 * açıkken. Bayrak, Reader Firebase konsolunda Apple Services ID'yi
 * tanımladığında açılır; öncesinde düğme hiç görünmez (tıklanıp
 * `operation-not-allowed` alan bir düğme olmaz).
 */
export const useAuthApple = () => {
  const { navigateTo } = useAppNavigation();
  const { setUser, setAuthenticated } = useAuthStore();
  const registrationStore = useRegistrationStore();
  const bayrak = useFlag(APPLE_OAUTH_BAYRAGI);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | undefined>(undefined);

  const gorunur = Platform.OS === 'android' && bayrak;

  const handleAppleSignIn = async () => {
    try {
      setLoading(true);
      setError(undefined);

      const { user, error: signInError } = await signInWithApple();
      if (signInError || !user) {
        throw signInError || new Error('Apple sign in failed');
      }
      // Apple e-postayı gizleyebilir (relay adresi) ama Firebase kullanıcısında
      // bir e-posta olur; yoksa sunucuya boş e-posta UYDURULMAZ.
      if (!user.email) throw new Error('Apple sign in returned no email');

      const { exists, error: checkError } = await checkUserExistence(user.email);
      if (checkError) throw checkError;

      if (exists) {
        setUser(user);
        setAuthenticated(true);
      } else {
        registrationStore.setIsSocial(true, 'apple');
        registrationStore.setPartialData({
          email: user.email,
          name: user.displayName || '',
          avatarUrl: user.photoURL || '',
        });
        if (user.displayName) {
          // @ts-ignore — nested navigation (bkz. useSocialAuth)
          navigateTo('Registration', { screen: 'RegUsername' });
        } else {
          // @ts-ignore
          navigateTo('Registration', { screen: 'RegName' });
        }
      }
    } catch (err: any) {
      console.error('Apple Sign In Error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return { gorunur, handleAppleSignIn, loading, error };
};
