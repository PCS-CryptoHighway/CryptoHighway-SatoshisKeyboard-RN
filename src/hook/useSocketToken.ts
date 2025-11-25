import { useEffect, useState } from 'react';
import {
  getAuth,
  getIdToken,
  onIdTokenChanged,
} from '@react-native-firebase/auth';

export const useSocketToken = () => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(getAuth(), async user => {
      if (user) {
        try {
          const idToken = await getIdToken(user);
          setToken(idToken);
        } catch (error) {
          console.error(error);
          setToken(null);
        }
      } else {
        setToken(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { token, loading };
};
