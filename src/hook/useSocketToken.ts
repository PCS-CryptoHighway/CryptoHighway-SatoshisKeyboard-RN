import { useEffect, useRef, useState } from 'react';
import {
  getAuth,
  getIdToken,
  onIdTokenChanged,
} from '@react-native-firebase/auth';
import { createUILogger } from '../utils/logger';

export const useSocketToken = () => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loggerRef = useRef(createUILogger('Hook:SocketToken'));

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(getAuth(), async user => {
      if (user) {
        try {
          const idToken = await getIdToken(user);
          setToken(idToken);
          loggerRef.current.debug('Socket token refreshed', {
            uid: user.uid,
          });
        } catch (error) {
          loggerRef.current.error('Socket token refresh failed', error);
          setToken(null);
        }
      } else {
        setToken(null);
        loggerRef.current.info('Socket token cleared (no user)');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { token, loading };
};
