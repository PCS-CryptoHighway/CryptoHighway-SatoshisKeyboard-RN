import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';
import { ApiClient } from '../apiClient';
import { getIdToken } from '@react-native-firebase/auth';
import { ICaravanItem, ICaravanTopUp } from './caravan.type';
import { toAppError } from '../../utils/error';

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
  } = await caravanClient.get<ICaravanItem[]>('/items', {
    params: { cursor, limit },
  });
  if (error) {
    console.error('getCaravanItems error', error);
    throw toAppError(error);
  }
  console.log('getCaravanItems -> ', {
    data,
    cursor: cursorResponse,
    limit: limitResponse,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

type GetTopUpsParams = {
  cursor?: string;
  limit?: number;
  currency?: 'PCS' | 'USD';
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
    console.error('getTopUps error', error);
    throw toAppError(error);
  }
  console.log('getTopUps -> ', {
    data,
    cursor: cursorResponse,
    limit: limitResponse,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

export type PurchasePayload = {
  provider: 'GOOGLE';
  type: 'ITEM' | 'TOPUP';
  caravanItemId?: string;
  topupId?: string;
  receipt: string;
};

export const purchase = async ({
  provider,
  type,
  caravanItemId,
  topupId,
  receipt,
}: PurchasePayload) => {
  try {
    const { error } = await caravanClient.post('/purchases', {
      provider,
      type,
      caravanItemId,
      topupId,
      receipt,
    });
    if (error) {
      throw error;
    }
    console.log('purchase success');
    return;
  } catch (error) {
    console.error('purchase error', error);
    throw toAppError(error);
  }
};
