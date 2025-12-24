import { apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';

export interface AppInfoResponse {
  minVersion: string;
  currentVersion: string;
}

export const getAppInfo = async (): Promise<AppInfoResponse> => {
  try {
    const { data, error } = await apiClient.get<AppInfoResponse>(
      '/app-info/ANDROID',
    );

    if (error) {
      throw error;
    }

    return data!;
  } catch (error) {
    throw toAppError(error);
  }
};
