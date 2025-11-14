import { toAppError } from '../../utils/error';
import { apiClient, ListParams } from '../apiClient';
import { ICreateFriendRequest, IFriend, IFriendRequest } from './friend.types';

export const createFriendRequest = async (request: ICreateFriendRequest) => {
  try {
    const { data, error } = await apiClient.post<IFriend>(
      '/friends/requests',
      request,
    );
    if (error) {
      throw error;
    }
    console.log('createFriendRequest success', data);
    return data;
  } catch (error) {
    console.error('createFriendRequest error', error);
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
    console.log('getFriendRequests success', {
      count: data.length,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getFriendRequests error', error);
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
    console.log('getFriends -> ', {
      count: data.length,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getFriends error', error);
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
    console.log('acceptFriendRequest success');
    return data;
  } catch (error) {
    console.error('acceptFriendRequest error', error);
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
    console.log('rejectFriendRequest success');
    return;
  } catch (error) {
    console.error('rejectFriendRequest error', error);
    throw toAppError(error);
  }
};
