import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { createUILogger } from '../utils/logger';
import { decideNextStep } from '../utils/handlers';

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

    const unsubscribe = onAuthStateChanged(getAuth(), async user => {
      if (user) {
        setUser(user);
        setIsLoggedIn(true);
        loggerRef.current.info('Auth state changed: firebase user found', {
          uid: user.uid,
          email: user.email ?? null,
        });

        // Firebase user'ı tek başına "auth" kabul ETME.
        // decideNextStep ile backend profile + email verification durumuna bak.
        try {
          const decision = await decideNextStep(user);

          if (decision.step === 'HOME') {
            // Profil tamamlanmış, kullanıcı tam anlamıyla authenticated
            setAuthenticated(true);
          } else {
            // VERIFY_EMAIL / COMPLETE_PROFILE / ERROR
            // Kullanıcı AuthNavigator tarafında kalmalı
            setAuthenticated(false);
          }
        } catch (e) {
          loggerRef.current.error('decideNextStep failed on bootstrap', e);
          setAuthenticated(false);
        }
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
  }, [setUser, clearUser, setAuthenticated]);

  return { loading, isLoggedIn };
};
