import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { getNotifications } from '../services/notification/notification.service';
import {
  INotification,
  NotificationTopic,
  NotificationListResponse,
} from '../services/notification/notification.types';
import { useAuthStore } from '../store/authStore';
import { AppError } from '../utils/error';
import { Query } from '../services/apiClient';
import { useMemo } from 'react';
type TopicFilter = NotificationTopic | 'ALL';

export const useNotifications = (topic: TopicFilter = 'ALL') => {
  const user = useAuthStore(state => state.user);

  const query: Query[] = useMemo(() => {
    return topic === 'ALL' ? [] : [{ field: 'topic', value: topic }];
  }, [topic]);

  return useInfiniteQuery({
    queryKey: ['notifications', topic, user?.uid],
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getNotifications({
        userId: user?.uid ?? '',
        cursor: pageParam,
        limit: 20,
        query,
      });
      return { data, cursor, limit };
    },
    enabled: !!user?.uid,
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
    initialPageParam: '',
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });
};

export const useLatestNotifications = (limit = 3, query: Query[] = []) => {
  const user = useAuthStore(state => state.user);

  return useQuery<INotification[], AppError>({
    queryKey: ['notifications', 'latest', user?.uid, query, limit],
    queryFn: async () => {
      const { data } = await getNotifications({
        userId: user?.uid ?? '',
        limit,
        query: [],
      });
      return data;
    },
    enabled: !!user?.uid,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
};
