import { apiClient, ListParams, Query, toQueryParam } from '../apiClient';
import { INotification, NotificationListResponse } from './notification.types';
import { toAppError } from '../../utils/error';

type GetNotificationsParams = ListParams & {
  userId: string;
  query?: Query[];
};

export const getNotifications = async ({
  userId,
  cursor,
  limit,
  query,
}: GetNotificationsParams): Promise<NotificationListResponse> => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<INotification[]>(`/users/${userId}/notifications`, {
      params: {
        cursor,
        limit,
        query: toQueryParam(query),
      },
    });

    if (error) {
      throw error;
    }

    return {
      data: data ?? [],
      cursor: cursorResponse,
      limit: limitResponse,
    };
  } catch (error) {
    throw toAppError(error);
  }
};
