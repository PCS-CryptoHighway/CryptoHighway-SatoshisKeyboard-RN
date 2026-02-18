import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { useRegistrationStore } from '../../../../store/registrationStore';
import { useAuthStore } from '../../../../store/authStore';
import {
  signUpWithPassword,
  createUserProfile,
} from '../../../../services/auth/auth.service';

export const useRegFinal = () => {
  const { email, name, username, password, avatarUrl, clear } = useRegistrationStore();
  const setUser = useAuthStore(state => state.setUser);
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onStart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { user, error: signUpError } = await signUpWithPassword(email, password);
      if (signUpError) {
        setError(signUpError.key);
        return;
      }
      if (!user) {
        setError('errors.auth.unknown');
        return;
      }
      setUser(user);

      const platform = Platform.OS.toUpperCase() as 'IOS' | 'ANDROID' | 'WEB';
      const { error: profileError } = await createUserProfile({
        name,
        username,
        avatarUrl: avatarUrl || undefined,
        platform,
      });

      if (profileError) {
        setError(profileError.key);
        return;
      }

      clear();
      setAuthenticated(true);
    } finally {
      setLoading(false);
    }
  }, [email, name, username, password, avatarUrl, setUser, setAuthenticated, clear]);

  return { email, name, username, avatarUrl, loading, error, onStart };
};
