import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';
import { ApiClient } from '../apiClient';
import { getIdToken } from '@react-native-firebase/auth';
import { ICaravanRotationItem, ICaravanTopUp } from './caravan.type';
import { toAppError } from '../../utils/error';

const caravanClient = new ApiClient({
  baseURL: API_URL + '/caravan',
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

type GetCurrentRotationParams = {
  cursor?: string;
  limit?: number;
};

export const getCurrentRotation = async ({
  cursor,
  limit,
}: GetCurrentRotationParams) => {
  const {
    data,
    error,
    cursor: cursorResponse,
    limit: limitResponse,
  } = await caravanClient.get<ICaravanRotationItem[]>('/rotations/current', {
    params: { cursor, limit },
  });
  if (error) {
    console.error('getCurrentRotation error', error);
    throw toAppError(error);
  }
  console.log('getCurrentRotation -> ', {
    data,
    cursor: cursorResponse,
    limit: limitResponse,
  });
  return { data, cursor: cursorResponse, limit: limitResponse };
};

type GetTopUpsParams = {
  cursor?: string;
  limit?: number;
  toCurrency?: 'PCS' | 'USD';
};

export const getTopUps = async ({
  cursor,
  limit,
  toCurrency,
}: GetTopUpsParams) => {
  const {
    data,
    error,
    cursor: cursorResponse,
    limit: limitResponse,
  } = await caravanClient.get<ICaravanTopUp[]>('/top-up', {
    params: {
      cursor,
      limit,
      query: toCurrency ? `toCurrency==${toCurrency}` : undefined,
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
