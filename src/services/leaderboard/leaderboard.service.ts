import { API_URL } from '@env';
import { ApiClient } from '../apiClient';
import { useAuthStore } from '../../store/authStore';
import { getIdToken } from '@react-native-firebase/auth';
import {
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardTitle,
} from './leaderboard.types';

const leaderboardClient = new ApiClient({
  baseURL: API_URL,
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export type GetLeaderboardParams = {
  title: LeaderboardTitle;
  period: LeaderboardPeriod;
  cursor?: string;
  limit?: number;
};

export const getLeaderboard = async ({
  title,
  period,
  cursor,
  limit = 20,
}: GetLeaderboardParams) => {
  const params = {
    cursor,
    limit,
    query: `periodType==${period}`,
  };
  
  console.log('[Leaderboard Service] Request params:', {
    title,
    period,
    params,
    url: `/leaderboards/${title}`,
  });

  const response = await leaderboardClient.get<LeaderboardEntry[]>(
    `/leaderboards/${title}`,
    {
      params,
    },
  );

  console.log('[Leaderboard Service] Full response:', {
    hasError: !!response.error,
    error: response.error,
    hasData: !!response.data,
    dataType: Array.isArray(response.data) ? 'array' : typeof response.data,
    dataLength: Array.isArray(response.data) ? response.data.length : 'N/A',
    data: response.data,
    cursor: response.cursor,
    limit: response.limit,
  });

  if (response.error) {
    console.error('[Leaderboard Service] Error:', response.error);
    throw response.error;
  }

  console.log('[Leaderboard Service] Returning response:', {
    dataLength: Array.isArray(response.data) ? response.data.length : 'N/A',
    cursor: response.cursor,
    limit: response.limit,
  });

  return response;
};
