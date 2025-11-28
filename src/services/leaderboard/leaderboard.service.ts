import { API_URL } from '@env';
import { ApiClient } from '../apiClient';
import {
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardTitle,
} from './leaderboard.types';

const leaderboardClient = new ApiClient({
  baseURL: API_URL,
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
  const response = await leaderboardClient.get<LeaderboardEntry[]>(
    `/leaderboards/${title}`,
    {
      params: {
        cursor,
        limit,
        query: `periodType==${period}`,
      },
    },
  );

  if (response.error) {
    throw response.error;
  }

  return response;
};
