import { toAppError } from '../../utils/error';
import { apiClient } from '../apiClient';
import { AvatarKind, IAvatar } from './avatar.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Avatar');

export const getAvatars = async (kind: AvatarKind) => {
  try {
    const { data, error } = await apiClient.get<IAvatar[]>(
      `/avatars?kind=${kind.toLowerCase()}`,
    );
    if (error) {
      throw error;
    }
    logger.info('getAvatars success', { count: data.length, kind });
    return data;
  } catch (error) {
    throw toAppError(error);
  }
};
