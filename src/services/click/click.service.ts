import { apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';

export const click = async () => {
  try {
    const { error } = await apiClient.post('/click');
    if (error) {
      throw error;
    }
    return;
  } catch (error) {
    console.error('click error', error);
    throw toAppError(error);
  }
};
