import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { getPnlStats } from '../../../services/pnl/pnl.service';
import { PnLResponse } from '../../../services/pnl/pnl.types';

export const usePnL = () => {
  const { t } = useTranslation();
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
      setError(t('activity.pnl.error'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchPnL();
  }, [fetchPnL]);

  return { data, isLoading, error, refetch: fetchPnL };
};
