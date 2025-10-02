import { apiClient } from '../apiClient';
import { IGame } from './game.types';
import { toAppError } from '../../utils/error';

export const getGames = async () => {
  try {
    const { data, error } = await apiClient.get<IGame[]>('/games');
    if (error) {
      throw error;
    }
    console.log('getGames -> ', data);
    return data;
  } catch (error) {
    console.error('getGames error', error);
    throw toAppError(error);
  }
};
