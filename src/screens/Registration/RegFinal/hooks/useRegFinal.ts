import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { useRegistrationStore } from '../../../../store/registrationStore';
import { useAuthStore } from '../../../../store/authStore';
import {
  signUpWithPassword,
  createUserProfile,
} from '../../../../services/auth/auth.service';

export const useRegFinal = () => {
  const { email, name, username, password, avatarUrl, isSocial, clear } = useRegistrationStore();
  const setUser = useAuthStore(state => state.setUser);
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onStart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let user;
      
      if (isSocial) {
        // Social login users are already authenticated in Firebase
        // We just need to ensure we have the current user
        const { getAuth } = require('@react-native-firebase/auth');
        user = getAuth().currentUser;
        
        if (!user) {
             setError('errors.auth.not_authenticated');
             return;
        }
      } else {
        // Regular signup requires creating a user with password
        const { user: newUser, error: signUpError } = await signUpWithPassword(email, password);
        if (signUpError) {
          setError(signUpError.key);
          return;
        }
        user = newUser;
      }

      if (!user) {
        setError('errors.auth.unknown');
        return;
      }
      
      setUser(user);

      const platform = Platform.OS.toUpperCase() as 'IOS' | 'ANDROID' | 'WEB';
      const { profile, error: profileError } = await createUserProfile({
        name,
        username,
        avatarUrl: avatarUrl || undefined,
        platform,
      });

      if (profileError || !profile) {
        setError(profileError?.key || 'errors.auth.unknown');
        return;
      }

      // 4. Cache Update (Critical Fix)
      // Since setUser(user) triggers useProfile query earlier (with potentially stale/default data),
      // we must manually update the cache with the newly created profile data to ensure
      // the UI reflects the user's choices (e.g. avatar) immediately.
      const { useQueryClient } = require('@tanstack/react-query');
      const queryClient = useQueryClient();
      queryClient.setQueryData(['profile', user.uid], profile);

      clear();
      setAuthenticated(true);
    } finally {
      setLoading(false);
    }
  }, [email, name, username, password, avatarUrl, isSocial, setUser, setAuthenticated, clear]);

  return { email, name, username, avatarUrl, loading, error, onStart };
};
