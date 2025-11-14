import { apiClient, ListParams } from '../apiClient';
import { IUserItem } from './inventory.types';
import { toAppError } from '../../utils/error';

export const getUserItems = async (
  userId: string,
  { cursor, limit }: ListParams,
) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IUserItem[]>(`/users/${userId}/items`, {
      params: { cursor, limit },
    });
    if (error) {
      console.error('getUserItems error', error);
      throw toAppError(error);
    }
    console.log('getUserItems -> ', {
      data,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getUserItems error', error);
    throw toAppError(error);
  }
};
