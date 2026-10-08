import { apiClient } from '../apiClient';
import {
  RefinementPreview,
  RefineItemPayload,
  RefinementResult,
  ItemStatBlueprint,
} from './refinement.types';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Refinement');

/**
 * Belirli bir item'in refinement maliyet ve detaylarını getirir
 */
export const getRefinementPreview = async (userItemId: string) => {
  try {
    const { data, error } = await apiClient.get<RefinementPreview>(
      `/refinement/preview/${userItemId}`,
    );
    if (error) {
      logger.error('getRefinementPreview error', error);
      throw toAppError(error);
    }
    // Sunucu adı `p1xCost` (`refinement.service.ts`); 1.3 adı `usdCost` okunuyordu → boş "$".
    const ham = data as RefinementPreview & { p1xCost?: number };
    return { ...ham, usdCost: ham.p1xCost ?? ham.usdCost };
  } catch (error) {
    logger.error('getRefinementPreview error', error);
    throw toAppError(error);
  }
};

/**
 * Item üzerinde refinement işlemini dener
 */
export const refineItem = async (payload: RefineItemPayload) => {
  try {
    const { data, error } = await apiClient.post<RefinementResult>(
      '/refinement/refine',
      payload,
    );
    if (error) {
      logger.error('refineItem error', error);
      throw toAppError(error);
    }
    // Sunucu adı `costPaid.p1xAmount`; 1.3 adı `usdAmount` (aynı defter, P1X).
    const ham = data as RefinementResult & { costPaid?: { p1xAmount?: number } };
    return ham.costPaid
      ? { ...ham, costPaid: { ...ham.costPaid, usdAmount: ham.costPaid.p1xAmount ?? ham.costPaid.usdAmount } }
      : ham;
  } catch (error) {
    logger.error('refineItem error', error);
    throw toAppError(error);
  }
};

/**
 * Get all available item scaling blueprints
 */
export const getRefinementBlueprints = async () => {
  try {
    const { data, error } = await apiClient.get<
      Record<string, ItemStatBlueprint>
    >('/refinement/blueprints');
    if (error) {
      logger.error('getRefinementBlueprints error', error);
      throw toAppError(error);
    }
    return data;
  } catch (error) {
    logger.error('getRefinementBlueprints error', error);
    throw toAppError(error);
  }
};
