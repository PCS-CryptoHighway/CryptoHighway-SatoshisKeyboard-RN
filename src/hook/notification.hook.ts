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
  getUnreadCount,
  markAllAsRead,
  markOneAsRead,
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
export const useUnreadCount = () => {
  const user = useAuthStore(state => state.user);

  return useQuery<{ count: number }, AppError>({
    queryKey: ['notifications', 'unread-count', user?.uid],
    queryFn: async () => {
      const count = await getUnreadCount(user?.uid ?? '');
      return { count };
    },
    enabled: !!user?.uid,
    refetchInterval: 30000, // Poll every 30s as requested implicitly or just good practice? User didn't specify polling but said "count useQuery ile olur".
    // "hemen orada count invalidate edebiliriz... bu şekilde +9 ibaresi de gitmiş olur" implies strict invalidation management.
  });
};

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation<{ success: boolean }, AppError, void>({
    mutationFn: async () => {
      return await markAllAsRead(user?.uid ?? '');
    },
    onSuccess: () => {
      // Invalidate unread count immediately
      queryClient.invalidateQueries({
        queryKey: ['notifications', 'unread-count', user?.uid],
      });
      // Invalidate notifications list to reflect status changes if any (though user said "hemen tüm listeyi refetch edebilir")
      queryClient.invalidateQueries({
        queryKey: ['notifications', 'ALL', user?.uid],
      });
       queryClient.invalidateQueries({
        queryKey: ['notifications', 'latest', user?.uid],
      });
      // Also invalidate specific topic lists if needed, but 'notifications' key prefix might arguably cover it if we use fuzzy matching or specific keys. 
      // Our keys are ['notifications', topic, uid]. 
      // 'notifications' invalidation usually targets all starting with it? verify defaults.
      // Default exact: false. So yes. 
      // But let's be safe.
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkOneAsRead = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation<{ success: boolean }, AppError, string>({
    mutationFn: async (notificationId: string) => {
      return await markOneAsRead(user?.uid ?? '', notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['notifications', 'unread-count', user?.uid],
      });
       // We might NOT want to refetch the whole list just for one read if we handled it optimistically, 
       // but user requests React Query, so invalidation is the way.
       queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};
