import { useState, useEffect, useCallback } from 'react';
import {
  getUserCount,
  UserCountResponse,
} from '../services/stats/stats.service';

export interface UseUserCountResult {
  data: UserCountResponse | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch public user count data
 * Kullanım: Login ve Register sayfalarında early bird counter göstermek için
 */
export const useUserCount = (): UseUserCountResult => {
  const [data, setData] = useState<UserCountResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getUserCount();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error('Failed to fetch user count'),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
};
