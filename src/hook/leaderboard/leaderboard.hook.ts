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
    staleTime: 0,
    refetchOnMount: 'always',
    queryFn: async ({ pageParam }) => {
      console.log('[Leaderboard Hook] Fetching with params:', {
        title,
        period,
        cursor: pageParam as string | undefined,
        limit: DEFAULT_LIMIT,
      });

      const response = await getLeaderboard({
        title,
        period,
        cursor: pageParam as string | undefined,
        limit: DEFAULT_LIMIT,
      });

      console.log('[Leaderboard Hook] Received response from service:', {
        hasData: !!response.data,
        dataType: Array.isArray(response.data) ? 'array' : typeof response.data,
        dataLength: Array.isArray(response.data) ? response.data.length : 'N/A',
        data: response.data,
        cursor: response.cursor,
        limit: response.limit,
      });

      const pageResult = {
        data: response.data,
        cursor: response.cursor,
        limit: response.limit,
      };

      console.log('[Leaderboard Hook] Returning page result:', {
        dataLength: Array.isArray(pageResult.data)
          ? pageResult.data.length
          : 'N/A',
        cursor: pageResult.cursor,
        limit: pageResult.limit,
      });

      return pageResult;
    },
    getNextPageParam: lastPage => {
      // Eğer data yoksa veya boşsa, daha fazla sayfa yok
      if (!lastPage.data || lastPage.data.length === 0) {
        console.log(
          '[Leaderboard Hook] getNextPageParam: No data, no more pages',
        );
        return undefined;
      }

      // Eğer cursor yoksa veya boşsa, daha fazla sayfa yok
      if (!lastPage.cursor || lastPage.cursor.trim() === '') {
        console.log(
          '[Leaderboard Hook] getNextPageParam: No cursor, no more pages',
        );
        return undefined;
      }

      // Eğer gelen data limit'ten azsa, bu son sayfa
      const limit = lastPage.limit ?? DEFAULT_LIMIT;
      if (lastPage.data.length < limit) {
        console.log(
          '[Leaderboard Hook] getNextPageParam: Data length less than limit, last page',
          {
            dataLength: lastPage.data.length,
            limit,
          },
        );
        return undefined;
      }

      // Cursor varsa ve data limit kadar ise, bir sonraki sayfa var
      console.log('[Leaderboard Hook] getNextPageParam: Has more pages', {
        dataLength: lastPage.data.length,
        limit,
        cursor: lastPage.cursor,
      });
      return lastPage.cursor;
    },
  });
