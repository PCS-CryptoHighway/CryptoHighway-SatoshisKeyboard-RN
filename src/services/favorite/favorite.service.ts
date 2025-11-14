import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { IFavorite, IFavoriteCreate } from './favorite.types';

export const getFavorites = async () => {
  try {
    const { data, error } = await apiClient.get<IFavorite[]>('/favorites');
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('getFavorites error', error);
    throw toAppError(error);
  }
};

export const createFavorite = async (favorite: IFavoriteCreate) => {
  try {
    const { data, error } = await apiClient.post<IFavorite>(
      '/favorites',
      favorite,
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('createFavorite error', error);
    throw toAppError(error);
  }
};

export const deleteFavorite = async (coin: string) => {
  try {
    const { error } = await apiClient.delete<IFavorite>(`/favorites/${coin}`);
    if (error) {
      throw error;
    }
    console.log('deleteFavorite success');
    return;
  } catch (error) {
    console.error('deleteFavorite error', error);
    throw toAppError(error);
  }
};
