import { apiClient } from '../../apiClient';
import {
  AdminAppInfo,
  CreateAppInfoRequest,
  UpdateAppInfoRequest,
} from './appVersionManagement.types';

const extractErrorMessage = (fallback: string, error?: { message?: string }) => {
  if (error?.message && error.message.trim()) {
    return error.message;
  }
  return fallback;
};

export const getAppInfo = async (platform: string) => {
  const response = await apiClient.get<AdminAppInfo>(
    `/app-info/${platform.toLowerCase()}`,
  );

  if (response.error) {
    throw new Error(
      extractErrorMessage('App info could not be loaded.', response.error),
    );
  }

  return response.data ?? null;
};

export const getAllAppInfo = async () => {
  const results: AdminAppInfo[] = [];

  for (const platform of ['ios', 'android']) {
    try {
      const response = await apiClient.get<AdminAppInfo>(
        `/app-info/${platform}`,
      );
      if (response.data) {
        results.push(response.data);
      }
    } catch {
      // platform not configured yet, skip
    }
  }

  return results;
};

export const createAppInfo = async (payload: CreateAppInfoRequest) => {
  const response = await apiClient.post<AdminAppInfo>('/app-info', payload);

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('App info could not be created.', response.error),
    );
  }

  return response.data;
};

export const updateAppInfo = async (
  platform: string,
  payload: UpdateAppInfoRequest,
) => {
  const response = await apiClient.put<AdminAppInfo>(
    `/app-info/${platform.toLowerCase()}`,
    payload,
  );

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('App info could not be updated.', response.error),
    );
  }

  return response.data;
};
