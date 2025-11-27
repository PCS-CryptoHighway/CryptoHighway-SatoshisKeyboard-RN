import { toAppError } from '../../utils/error';
import { apiClient, ListParams } from '../apiClient';
import { ICreateFriendRequest, IFriend, IFriendRequest } from './friend.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Friend');

export const createFriendRequest = async (request: ICreateFriendRequest) => {
  try {
    const { data, error } = await apiClient.post<IFriend>(
      '/friends/requests',
      request,
    );
    if (error) {
      throw error;
    }
    logger.info('createFriendRequest success', {
      id: data.id,
      username: data.username,
    });
    return data;
  } catch (error) {
    logger.error('createFriendRequest error', error);
    throw toAppError(error);
  }
};

export const getFriendRequests = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IFriendRequest[]>('/friends/requests', {
      params: {
        cursor,
        limit,
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getFriendRequests success', {
      count: data.length,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getFriendRequests error', error);
    throw toAppError(error);
  }
};

export const getFriends = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IFriend[]>('/friends', {
      params: {
        cursor,
        limit,
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getFriends success', {
      count: data.length,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getFriends error', error);
    throw toAppError(error);
  }
};

export const acceptFriendRequest = async (id: string) => {
  try {
    const { data, error } = await apiClient.post<IFriend>(
      `/friends/requests/${id}/accept`,
    );
    if (error) {
      throw error;
    }
    logger.info('acceptFriendRequest success', { id });
    return data;
  } catch (error) {
    logger.error('acceptFriendRequest error', error);
    throw toAppError(error);
  }
};

export const rejectFriendRequest = async (id: string) => {
  try {
    const { error } = await apiClient.post<IFriend>(
      `/friends/requests/${id}/reject`,
    );
    if (error) {
      throw error;
    }
    logger.info('rejectFriendRequest success', { id });
    return;
  } catch (error) {
    logger.error('rejectFriendRequest error', error);
    throw toAppError(error);
  }
};
