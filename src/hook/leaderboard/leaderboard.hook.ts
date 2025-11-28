import { useInfiniteQuery } from '@tanstack/react-query';
import {
  getLeaderboard,
  GetLeaderboardParams,
} from '../../services/leaderboard/leaderboard.service';
import {
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardTitle,
} from '../../services/leaderboard/leaderboard.types';

const DEFAULT_LIMIT = 20;

type LeaderboardPage = {
  data: LeaderboardEntry[];
  cursor?: string;
  limit?: number;
};

export const useLeaderboard = (
  title: LeaderboardTitle,
  period: LeaderboardPeriod,
) =>
  useInfiniteQuery<LeaderboardPage>({
    queryKey: ['leaderboard', title, period],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const response = await getLeaderboard({
        title,
        period,
        cursor: pageParam,
        limit: DEFAULT_LIMIT,
      });
      return {
        data: response.data,
        cursor: response.cursor,
        limit: response.limit,
      };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
