import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { createUILogger } from '../utils/logger';

export const useAuth = () => {
  const setUser = useAuthStore(s => s.setUser);
  const clearUser = useAuthStore(s => s.clearUser);
  const setAuthenticated = useAuthStore(s => s.setAuthenticated);

  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const hasBootstrappedRef = useRef(false);

  const loggerRef = useRef(createUILogger('Hook:Auth'));

  useEffect(() => {
    loggerRef.current.info('Bootstrapping auth listener');
    if (hasBootstrappedRef.current) return;
    hasBootstrappedRef.current = true;

    const unsubscribe = onAuthStateChanged(getAuth(), user => {
      if (user) {
        setUser(user);
        setAuthenticated(true);
        setIsLoggedIn(true);
        loggerRef.current.info('Auth state changed: signed in', {
          uid: user.uid,
          email: user.email ?? null,
        });
      } else {
        clearUser();
        setAuthenticated(false);
        setIsLoggedIn(false);
        loggerRef.current.info('Auth state changed: signed out');
      }
      setLoading(false);
      unsubscribe();
    });
    return () => {
      try {
        unsubscribe();
      } catch {}
    };
  }, [setUser, clearUser]);

  return { loading, isLoggedIn };
};
