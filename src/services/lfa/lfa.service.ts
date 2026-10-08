import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import {
  LFAClaimPayload,
  LFASubmitPayload,
  IUserLfaStats,
  BadgeStatusResponse,
  BadgeSlotResponse,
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

/** apiClient `{ data }` zarfını açar. LFA rozetinin v3 yuvası (Server `SLOT_GAME_MAP` 1 = lfa). */
export const LFA_ROZET_YUVASI = 1;

/**
 * KARAR 67 — pasif seçici: `availablePassives` sunucuda yalnız SAHİP OLUNAN
 * (quantity > 0), kuşanılı olmayan havuz eşyalarıdır. İstemci listeyi
 * genişletmez; sahiplik iki kez sunucuda sınanır.
 */
export const getLfaBadgeSlot = async (): Promise<BadgeSlotResponse> => {
  const { data, error } = await apiClient.get<BadgeSlotResponse>(`/v3/badges/${LFA_ROZET_YUVASI}`);
  if (error || !data) {
    logger.error('getLfaBadgeSlot error', error);
    throw toAppError(error);
  }
  return data;
};

/** Hata `PASSIVE_NOT_OWNED` → `errors.backend.passiveNotOwned` (D8). */
export const selectLfaBadgePassive = async (itemCode: string): Promise<BadgeSlotResponse> => {
  const { data, error } = await apiClient.post<BadgeSlotResponse>(
    `/v3/badges/${LFA_ROZET_YUVASI}/passive`,
    { itemCode },
  );
  if (error || !data) {
    logger.error('selectLfaBadgePassive error', error);
    throw toAppError(error);
  }
  return data;
};
