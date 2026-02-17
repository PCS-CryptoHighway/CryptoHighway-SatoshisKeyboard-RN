import { useState, useEffect, useCallback } from 'react';
import { getPnlStats } from '../../../services/pnl/pnl.service';
import { PnLResponse } from '../../../services/pnl/pnl.types';

export const usePnL = () => {
  const [data, setData] = useState<PnLResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPnL = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getPnlStats();
      setData(result);
      setError(null);
    } catch (err) {
      setError('Failed to fetch PnL stats');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPnL();
  }, [fetchPnL]);

  return { data, isLoading, error, refetch: fetchPnL };
};
