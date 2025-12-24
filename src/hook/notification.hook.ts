import {
  useInfiniteQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  getNotifications,
  getNotificationPreferences,
  updateNotificationPreferences,
} from '../services/notification/notification.service';
import {
  INotification,
  NotificationTopic,
  NotificationListResponse,
  INotificationPreferences,
  PreferencesUpdatePayload,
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

export const useNotificationPreferences = () => {
  const user = useAuthStore(state => state.user);

  return useQuery<INotificationPreferences, AppError>({
    queryKey: ['notifications', 'preferences', user?.uid],
    queryFn: async () => {
      return await getNotificationPreferences();
    },
    enabled: !!user?.uid,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });
};

export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation<{ success: boolean }, AppError, PreferencesUpdatePayload>({
    mutationFn: async (payload: PreferencesUpdatePayload) => {
      return await updateNotificationPreferences(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['notifications', 'preferences', user?.uid],
      });
    },
  });
};
