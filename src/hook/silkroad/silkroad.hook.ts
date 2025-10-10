import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  getCurrentRotation,
  getTopUps,
} from '../../services/caravan/caravan.service';
import {
  buyStoreItem,
  bidStoreItem,
  getStoreItems,
} from '../../services/store-item/storeItem.service';
import { Query, Sort } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { BidStoreItemPayload } from '../../services/store-item/storeItem.types';

export const useCurrentRotation = () =>
  useInfiniteQuery({
    queryKey: ['current'],
    initialPageParam: '', // senin backend için sorun yok diyorsun
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getCurrentRotation({
        cursor: pageParam, // istersen pageParam ?? undefined yapabilirsin
        limit: undefined,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });

export const useTopUps = (toCurrency: 'PCS' | 'USD') =>
  useInfiniteQuery({
    queryKey: ['topUps', toCurrency],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getTopUps({
        cursor: pageParam,
        limit: undefined,
        toCurrency,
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
