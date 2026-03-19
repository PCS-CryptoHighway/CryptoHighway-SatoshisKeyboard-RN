import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  getCaravanItems,
  getTopUps,
  purchase,
  claimAdReward,
  PurchasePayload,
} from '../../services/caravan/caravan.service';
import {
  buyStoreItem,
  bidStoreItem,
  getStoreItems,
  addStoreItems,
  deleteStoreItem,
} from '../../services/store-item/storeItem.service';
import { Query, Sort } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import {
  AddStoreItemPayload,
  BidStoreItemPayload,
} from '../../services/store-item/storeItem.types';
export const useCaravanItems = () =>
  useInfiniteQuery({
    queryKey: ['caravan-items'],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getCaravanItems({
        cursor: pageParam,
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });

export const useTopUps = (currency: 'GOLD' | 'USD') =>
  useInfiniteQuery({
    queryKey: ['top-ups', currency],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getTopUps({
        cursor: pageParam,
        limit: undefined,
        currency,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });

export const useStoreItems = ({
  query,
  search,
  sort,
}: {
  query: Query[] | undefined;
  search: string | undefined;
  sort: Sort[] | undefined;
}) =>
  useInfiniteQuery({
    queryKey: ['storeItems', query, search, sort],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getStoreItems({
        cursor: pageParam,
        limit: undefined,
        query,
        search,
        sort,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });

export const useBuyStoreItem = (id: string) => {
  const user = useAuthStore(state => state.user);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await buyStoreItem(id);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['user-items', user?.uid] });
    },
  });
};

export const useBidStoreItem = (id: string) => {
  const user = useAuthStore(state => state.user);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bid, note }: BidStoreItemPayload) => {
      await bidStoreItem(id, { bid, note });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['user-items', user?.uid] });
    },
  });
};

export const useAddStoreItem = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation({
    mutationFn: async (payload: AddStoreItemPayload) => {
      await addStoreItems(payload);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['user-items', user?.uid] });
    },
  });
};

export const useDeleteStoreItem = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation({
    mutationFn: async (id: string) => {
      await deleteStoreItem(id);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['user-items', user?.uid] });
    },
  });
};

export const usePurchase = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation({
    mutationFn: async (payload: PurchasePayload) => {
      await purchase(payload);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['top-ups'] });
      queryClient.invalidateQueries({ queryKey: ['caravan-items'] });
      queryClient.invalidateQueries({ queryKey: ['user-items', user?.uid] });
      queryClient.invalidateQueries({ queryKey: ['user-item-by-code', user?.uid] });
    },
  });
};

export const useClaimAdReward = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation({
    mutationFn: async () => {
      return await claimAdReward();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
    },
  });
};
