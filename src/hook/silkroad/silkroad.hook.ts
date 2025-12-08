import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  InfiniteData,
} from '@tanstack/react-query';
import {
  getCaravanItems,
  getTopUps,
  purchase,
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
import { IUserItem } from '../../services/inventory/inventory.types';

type UserItemsPage = {
  data: IUserItem[];
  cursor?: string;
  limit?: number;
};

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
    },
  });
};

export const useAddStoreItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userItemId,
      price,
      quantity,
      note,
    }: AddStoreItemPayload) => {
      await addStoreItems({ userItemId, price, quantity, note });
    },
    onSuccess: (_, variables) => {
      const uid = useAuthStore.getState().user?.uid;
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      if (uid) {
        queryClient.setQueryData<InfiniteData<UserItemsPage>>(
          ['user-items', uid],
          old => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map(page => ({
                ...page,
                data: page.data.map(item => {
                  if (item.id !== variables.userItemId) {
                    return item;
                  }
                  const currentAvailable =
                    item.availableQuantity ?? item.quantity ?? 0;
                  const nextAvailable = Math.max(
                    0,
                    currentAvailable - variables.quantity,
                  );
                  return {
                    ...item,
                    availableQuantity: nextAvailable,
                  };
                }),
              })),
            };
          },
        );
        queryClient.invalidateQueries({ queryKey: ['user-items', uid] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['user-items'] });
      }
    },
  });
};

export const usePurchase = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation({
    mutationFn: async ({
      provider,
      type,
      caravanItemId,
      topupId,
      receipt,
    }: PurchasePayload) => {
      await purchase({ provider, type, caravanItemId, topupId, receipt });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
      if (variables.type === 'TOPUP') {
        queryClient.invalidateQueries({ queryKey: ['wallet', user?.uid] });
        queryClient.invalidateQueries({ queryKey: ['top-ups'] });
      } else if (variables.type === 'ITEM') {
        if (user?.uid) {
          queryClient.invalidateQueries({ queryKey: ['user-items', user.uid] });
        } else {
          queryClient.invalidateQueries({ queryKey: ['user-items'] });
        }
        queryClient.invalidateQueries({ queryKey: ['caravan-items'] });
      }
    },
  });
};

export const useDeleteStoreItem = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await deleteStoreItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storeItems'] });
    },
  });
};
