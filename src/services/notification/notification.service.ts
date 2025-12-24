import { apiClient, ListParams, Query, toQueryParam } from '../apiClient';
import {
  DeviceRegisterPayload,
  INotification,
  NotificationListResponse,
  PreferencesUpdatePayload,
  INotificationPreferences,
} from './notification.types';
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

export const registerDevice = async (payload: DeviceRegisterPayload) => {
  try {
    const { error } = await apiClient.post(
      `/notifications/devices/register`,
      payload,
    );
    if (error) throw error;
    return { success: true };
  } catch (error) {
    throw toAppError(error);
  }
};

export const updateNotificationPreferences = async (
  payload: PreferencesUpdatePayload,
) => {
  try {
    const { error } = await apiClient.post(
      `/notifications/preferences`,
      payload,
    );
    if (error) throw error;
    return { success: true };
  } catch (error) {
    throw toAppError(error);
  }
};

export const getNotificationPreferences = async () => {
  try {
    const { data, error } = await apiClient.get<INotificationPreferences>(
      '/notifications/preferences',
    );
    if (error) throw error;
    return data;
  } catch (error) {
    throw toAppError(error);
  }
};
