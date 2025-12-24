import { useState, useEffect } from 'react';
import { getAppInfo, AppInfoResponse } from '../services/app/app.service';

export const useAppInfo = () => {
  const [data, setData] = useState<AppInfoResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchAppInfo = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const result = await getAppInfo();
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err : new Error('Failed to fetch app info'),
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchAppInfo();

    return () => {
      isMounted = false;
    };
  }, []);

  return { data, isLoading, error };
};
