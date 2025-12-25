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
// ... existing code ...

export const getUnreadCount = async (userId: string) => {
  try {
    const { data, error } = await apiClient.get<{ count: number }>(
      `/users/${userId}/notifications/unread-count`,
    );
    if (error) throw error;
    // Assuming backend returns { count: number } or similar
    // Adjust if the response structure is different based on actual API
    // If data is just a number, use data. But type says object.
    return data?.count ?? 0;
  } catch (error) {
    throw toAppError(error);
  }
};

export const markAllAsRead = async (userId: string) => {
  try {
    const { error } = await apiClient.post(
      `/users/${userId}/notifications/read`,
    );
    if (error) throw error;
    return { success: true };
  } catch (error) {
    throw toAppError(error);
  }
};

export const markOneAsRead = async (userId: string, notificationId: string) => {
  try {
    const { error } = await apiClient.post(
      `/users/${userId}/notifications/${notificationId}/read`,
    );
    if (error) throw error;
    return { success: true };
  } catch (error) {
    throw toAppError(error);
  }
};
