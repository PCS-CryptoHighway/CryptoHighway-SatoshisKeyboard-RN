import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { IFavorite, IFavoriteCreate } from './favorite.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Favorite');

export const getFavorites = async () => {
  try {
    const { data, error } = await apiClient.get<IFavorite[]>('/favorites');
    if (error) {
      throw error;
    }
    logger.info('getFavorites success', { count: data.length });
    return data;
  } catch (error) {
    logger.error('getFavorites error', error);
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
    logger.info('createFavorite success', { coin: favorite.coin });
    return data;
  } catch (error) {
    logger.error('createFavorite error', error);
    throw toAppError(error);
  }
};

export const deleteFavorite = async (coin: string) => {
  try {
    const { error } = await apiClient.delete<IFavorite>(`/favorites/${coin}`);
    if (error) {
      throw error;
    }
    logger.info('deleteFavorite success', { coin });
    return;
  } catch (error) {
    logger.error('deleteFavorite error', error);
    throw toAppError(error);
  }
};
