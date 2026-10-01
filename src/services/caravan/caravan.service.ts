import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';
import { ApiClient } from '../apiClient';
import { getIdToken } from '@react-native-firebase/auth';
import { ICaravanItem, ICaravanTopUp } from './caravan.type';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Caravan');

const caravanClient = new ApiClient({
  baseURL: API_URL + '/caravan',
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

type GetCaravanItemsParams = {
  cursor?: string;
  limit?: number;
};

export const getCaravanItems = async ({
  cursor,
  limit,
}: GetCaravanItemsParams) => {
  const {
    data,
    error,
    cursor: cursorResponse,
    limit: limitResponse,
  } = await caravanClient.get<ICaravanItem[]>('/items/current', {
    params: { cursor, limit },
  });
  if (error) {
    logger.error('getCaravanItems error', error);
    throw toAppError(error);
  }
  logger.info('getCaravanItems success', {
    count: data.length,
    cursor: cursorResponse ?? null,
    limit: limitResponse ?? null,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

type GetTopUpsParams = {
  cursor?: string;
  limit?: number;
  currency?: 'GOLD' | 'USD';
};

export const getTopUps = async ({
  cursor,
  limit,
  currency,
}: GetTopUpsParams) => {
  const {
    data,
    error,
    cursor: cursorResponse,
    limit: limitResponse,
  } = await caravanClient.get<ICaravanTopUp[]>('/topups', {
    params: {
      cursor,
      limit,
      query: currency ? `currency==${currency}` : undefined,
    },
  });
  if (error) {
    logger.error('getTopUps error', error);
    throw toAppError(error);
  }
  logger.info('getTopUps success', {
    count: data.length,
    cursor: cursorResponse ?? null,
    limit: limitResponse ?? null,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

/**
 * `POST /purchases` gövdesi — sunucu `REQUEST_SHAPES` (ITEM · TOPUP · PACK)
 * ile birebir; tip başına yalnız kendi kimlik alanı bulunur. PACK bu
 * istemcide 2026-09-28'e kadar yoktu (A-4). Tanım `hook/iap/useIAPController.ts`.
 */
export type { PurchaseBody as PurchasePayload } from '../../hook/iap/useIAPController';
import type { PurchaseBody } from '../../hook/iap/useIAPController';

/**
 * Sunucunun teslim bayrağı — tören yalnız `delivered:true`da hak edilir.
 * `status` (REFUNDED/CANCELED = geri alınmış, sahiplik değil) ve `outcome`
 * (`ALREADY_OWNED` = paket zaten oyuncuda, bu ödeme onaylanmadı) add-only;
 * `teslimKarari` ikisinden hüküm verir (PLAY-PARA 2026-10-01).
 */
export type PurchaseResult = { delivered: boolean; status?: string; outcome?: string };

const purhaseClient = new ApiClient({
  baseURL: API_URL,
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export type AdRewardResponse = {
  rewarded: string;
};

export const claimAdReward = async (): Promise<AdRewardResponse> => {
  try {
    const { data, error } = await caravanClient.post<AdRewardResponse>(
      '/ad-reward',
    );
    if (error) {
      throw error;
    }
    logger.info('claimAdReward success', { rewarded: data?.rewarded ?? null });
    return data;
  } catch (error) {
    logger.error('claimAdReward error', error);
    throw toAppError(error);
  }
};

export const purchase = async (body: PurchaseBody): Promise<PurchaseResult> => {
  try {
    const { data, error } = await purhaseClient.post<PurchaseResult>('/purchases', body);
    if (error) {
      // `status` ve `code` AYNEN ilerler: `teslimKarari` bunlardan hüküm verir
      // (toAppError kodu ezer, hamı `original.code`ta bırakır).
      throw error;
    }
    const delivered = data?.delivered === true;
    const status = typeof data?.status === 'string' ? data.status : undefined;
    const outcome = typeof data?.outcome === 'string' ? data.outcome : undefined;
    logger.info('purchase success', {
      type: body.type,
      provider: body.provider,
      delivered,
      status: status ?? null,
      outcome: outcome ?? null,
    });
    return { delivered, status, outcome };
  } catch (error) {
    logger.error('purchase error', error);
    throw toAppError(error);
  }
};

