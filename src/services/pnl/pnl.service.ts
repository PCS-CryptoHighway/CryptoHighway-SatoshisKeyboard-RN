import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { PnLResponse } from './pnl.types';

export const getPnlStats = async (): Promise<PnLResponse> => {
  const { data, error } = await apiClient.get<PnLResponse>('/pnl/stats');
  if (error) {
    throw toAppError(error);
  }
  return data;
};
