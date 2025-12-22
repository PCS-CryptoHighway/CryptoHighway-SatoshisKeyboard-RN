import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import {
  getPurchaseHistory,
  getSalesHistory,
  getUserStoreBids,
  getUserStoreItemBids,
  getUserStoreItems,
  handleStoreItemBid,
  cancelStoreBid,
} from '../../services/profile/profile.service';
import { useAuthStore } from '../../store/authStore';
import { HandleStoreItemBidPayload } from '../../services/profile/profile.types';
import { useQueryClient } from '@tanstack/react-query';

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
        query: [
          {
            field: 'status',
            value: 'PLACED',
          },
        ],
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
        query: [
          {
            field: 'status',
            value: 'PLACED',
          },
        ],
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};

export const useUserStoreItems = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useInfiniteQuery({
    queryKey: ['user-store-items', userId],
    initialPageParam: '',
    enabled: !!userId,
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getUserStoreItems(userId ?? '', {
        cursor: pageParam,
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};

export const useHandleStoreItemBid = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore(state => state.user?.uid);

  return useMutation({
    mutationFn: async (payload: HandleStoreItemBidPayload) => {
      return await handleStoreItemBid(payload, userId ?? '');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', userId] });
      queryClient.invalidateQueries({
        queryKey: ['user-store-item-bids', userId],
      });
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['user-items', userId] });
    },
  });
};

export const useCancelStoreBid = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore(state => state.user?.uid);

  return useMutation({
    mutationFn: async (bidId: string) => {
      return await cancelStoreBid(bidId, userId ?? '');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', userId] });
      queryClient.invalidateQueries({ queryKey: ['user-store-bids', userId] });
    },
  });
};
