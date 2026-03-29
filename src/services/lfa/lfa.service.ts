import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import {
  LFAClaimPayload,
  LFASubmitPayload,
  IUserLfaStats,
  BadgeStatusResponse,
} from './lfa.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Statistics');

export const getUserLfaStats = async () => {
  try {
    const { data, error } = await apiClient.get<IUserLfaStats>(`/lfa/stats`);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    logger.error('getUserLfaStats error', error);
    throw toAppError(error);
  }
};

export const lfaClaim = async (payload: LFAClaimPayload) => {
  const { error } = await apiClient.post(`lfa/claim`, {
    combo: payload.combo,
  });
  if (error) {
    logger.error('lfaClaim error', error);
    throw toAppError(error);
  }
  logger.info('lfaClaim success', { payload });
  return;
};

export const lfaSubmit = async (payload: LFASubmitPayload) => {
  const { error } = await apiClient.post(`lfa/score`, {
    score: payload.score,
    mr: payload.mr,
  });
  if (error) {
    logger.error('lfaSubmit error', error);
    throw toAppError(error);
  }
  logger.info('lfaSubmit success', { payload });
  return;
};

export const getLfaBadgeStatus = async (): Promise<BadgeStatusResponse | null> => {
  try {
    const response = await apiClient.get<BadgeStatusResponse>('/lfa/badge');
    console.log('[BADGE_DEBUG] response:', JSON.stringify(response));
    if (response.error) {
      console.warn('[BADGE] API error:', response.error.status, response.error.message);
      return null;
    }
    return response.data ?? null;
  } catch (error) {
    console.warn('[BADGE] exception:', error);
    return null;
  }
};
