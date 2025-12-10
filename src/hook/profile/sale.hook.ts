import { useInfiniteQuery } from '@tanstack/react-query';
import {
  getPurchaseHistory,
  getSalesHistory,
  getUserStoreBids,
  getUserStoreItemBids,
} from '../../services/profile/profile.service';
import { useAuthStore } from '../../store/authStore';

export const useSalesHistory = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useInfiniteQuery({
    queryKey: ['sales-history', userId],
    initialPageParam: '',
    enabled: !!userId,
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getSalesHistory(userId ?? '', {
        cursor: pageParam,
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};

export const usePurchaseHistory = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useInfiniteQuery({
    queryKey: ['purchase-history', userId],
    initialPageParam: '',
    enabled: !!userId,
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getPurchaseHistory(userId ?? '', {
        cursor: pageParam,
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};

export const useUserStoreBids = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useInfiniteQuery({
    queryKey: ['user-store-bids', userId],
    initialPageParam: '',
    enabled: !!userId,
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getUserStoreBids(userId ?? '', {
        cursor: pageParam,
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};

export const useUserStoreItemBids = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useInfiniteQuery({
    queryKey: ['user-store-item-bids', userId],
    initialPageParam: '',
    enabled: !!userId,
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getUserStoreItemBids(userId ?? '', {
        cursor: pageParam,
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};
