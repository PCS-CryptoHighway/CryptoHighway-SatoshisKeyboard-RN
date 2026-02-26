import { useQuery } from '@tanstack/react-query';
import { getUnifiedPnlStats } from '../../../services/pnl/pnl.service';
import { PnlFilterType } from '../types';
import { PnlPeriod } from '../../../services/pnl/pnl.types';

const mapFilterToPeriod = (filter: PnlFilterType): PnlPeriod => {
  switch (filter) {
    case '24h':
      return '24h';
    case '7d':
      return '7d';
    case '1m':
      return '30d'; // Map 1m frontend value to 30d backend value
    case 'all':
    default:
      return 'all';
  }
};

export const useUnifiedPnl = (filter: PnlFilterType) => {
  const period = mapFilterToPeriod(filter);

  return useQuery({
    queryKey: ['unifiedPnlStats', period],
    queryFn: () => getUnifiedPnlStats(period),
    refetchInterval: 60000, // Refetch every minute
  });
};
