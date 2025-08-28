import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';

export const useAuth = () => {
  const setUser = useAuthStore(s => s.setUser);
  const clearUser = useAuthStore(s => s.clearUser);

  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const hasBootstrappedRef = useRef(false);

  useEffect(() => {
    console.debug('checking user authentication');
    if (hasBootstrappedRef.current) return;
    hasBootstrappedRef.current = true;

    const unsubscribe = onAuthStateChanged(getAuth(), user => {
      if (user) {
        setUser(user);
        setIsLoggedIn(true);
      } else {
        clearUser();
        setIsLoggedIn(false);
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
