import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { BadgeStatusResponse, BadgeSlotResponse } from './lfa.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Statistics');

// LFA vuruş/ödül/skor REST değil WebSocket'tir (KARAR 73): `store/LFA/lfaSoket.ts`.
// CH 1.3 kalıntısı `POST lfa/claim` · `POST lfa/score` · `GET /lfa/stats`
// sunucuda yoktu (2026-04-13'ten beri); istemci ödül formülüyle birlikte silindi.

/**
 * Blok 375 · KARAR 93: hata YUTULMAZ — `toAppError` fırlatılır, ekran hâli
 * (`hook/LFA/rozetHali`) OFFLINE · kapalı · hesap ayırır. Eskiden `null` dönüyordu:
 * düşen istek "rozet yok" ile aynı görünüyordu (iOS sessiz hata dalının aynası).
 */
export const getLfaBadgeStatus = async (): Promise<BadgeStatusResponse | null> => {
  const { data, error } = await apiClient.get<BadgeStatusResponse>('/lfa/badge');
  if (error) {
    logger.error('getLfaBadgeStatus error', error);
    throw toAppError(error);
  }
  return data ?? null;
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

/**
 * iOS `LFAService.getAllBadgeSlots` — `GET /v3/badges` (Server `getAllBadgeSlotsHandler`):
 * üç yuva (1 lfa · 2 terminal · 3 crypto). Activity EQUIPMENT yuva kartları okur (Blok 147).
 */
export const getAllBadgeSlots = async (): Promise<BadgeSlotResponse[]> => {
  const { data, error } = await apiClient.get<BadgeSlotResponse[]>('/v3/badges');
  if (error || !data) {
    logger.error('getAllBadgeSlots error', error);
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
