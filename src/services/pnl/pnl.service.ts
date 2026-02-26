import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { PnLResponse, UnifiedPnlStatsResponse, PnlPeriod } from './pnl.types';

export const getPnlStats = async (): Promise<PnLResponse> => {
  const { data, error } = await apiClient.get<PnLResponse>('/pnl/stats');
  if (error) {
    throw toAppError(error);
  }
  return data;
};

export const getUnifiedPnlStats = async (
  period: PnlPeriod,
): Promise<UnifiedPnlStatsResponse> => {
  const { data, error } = await apiClient.get<UnifiedPnlStatsResponse>(
    `/pnl/analysis?period=${period}`,
  );
  if (error) {
    throw toAppError(error);
  }
  return data;
};
