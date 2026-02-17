import { useCallback, useMemo } from 'react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';
import {
  IOrder,
  IOrderCreate,
  IPosition,
  IAddOrderToPosition,
  ITrades,
} from '../../services/market/market.types';
import {
  closeAllPositions,
  CloseAllSide,
  closeOrder,
  closePosition,
  createOrder,
  getOrders,
  getPositions,
  getTrades,
  addOrderToPosition,
  addOrderToOrder,
  harvestOpenPositionsProfits,
  getHarvestProfitsCost,
  HarvestPreview,
} from '../../services/market/market.service';
import { ListParams } from '../../services/apiClient';
import { AppError } from '../../utils/error';
import { useOpenOrderStore } from '../../store/openOrderStore';
import { createUILogger } from '../../utils/logger';
import { useAuthStore } from '../../store/authStore';

export const OPEN_ORDERS_QUERY_KEY = ['orders', 'pending'];
const MARKET_PAGE_LIMIT = 20;

type MarketFeedType = 'positions' | 'orders' | 'trades';

type MarketEntityMap = {
  positions: IPosition;
  orders: IOrder;
  trades: ITrades;
};

type MarketPage<T> = {
  data: T[];
  cursor?: string;
  limit?: number;
  count?: number;
};

const feedFetcherMap: Record<
  MarketFeedType,
  (params: ListParams) => Promise<MarketPage<any>>
> = {
  positions: getPositions,
  orders: getOrders,
  trades: getTrades,
};

export const useMarketFeed = <T extends MarketFeedType>(type: T) => {
  const feedLogger = useMemo(
    () => createUILogger(`MarketFeed:${type}`),
    [type],
  );

  return useInfiniteQuery<MarketPage<MarketEntityMap[T]>>({
    queryKey: ['market-feed', type],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const fetcher = feedFetcherMap[type];
      const cursor =
        typeof pageParam === 'string' && pageParam.length > 0
          ? pageParam
          : undefined;

      feedLogger.debug('Fetching market feed', {
        type,
        cursor: cursor ?? null,
      });
      try {
        const response = await fetcher({
          cursor,
          limit: MARKET_PAGE_LIMIT,
        });
        feedLogger.info('Market feed fetched', {
          type,
          items: response.data.length,
          nextCursor: response.cursor ?? null,
        });
        return response as MarketPage<MarketEntityMap[T]>;
      } catch (error) {
        feedLogger.error('Market feed fetch failed', { type, error });
        throw error;
      }
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 && lastPage.cursor ? lastPage.cursor : undefined,
  });
};

const buildOrderPayload = (side: IOrderCreate['side']): IOrderCreate => {
  const state = useOpenOrderStore.getState();

  if (!state.symbol) {
    throw new Error('Symbol is not selected');
  }

  if (state.type === 'LIMIT' && !state.price) {
    throw new Error('Limit price is required for limit orders');
  }

  const payload: IOrderCreate = {
    symbol: state.symbol,
    side,
    type: state.type,
    mode: state.mode,
    marginUsd: state.marginUsd,
    leverage: state.leverage,
  };

  if (state.type === 'LIMIT' && state.price) {
    payload.price = state.price;
  }

  return payload;
};

export const useOpenOrder = () => {
  const resetStore = useOpenOrderStore(state => state.reset);
  const openOrderLogger = useMemo(() => createUILogger('Market:OpenOrder'), []);

  const mutation = useMutation<IOrder, AppError, IOrderCreate>({
    mutationFn: variables => createOrder(variables),
    onSuccess: (data, variables) => {
      resetStore({ keepSymbol: true });
    },
  });
  const submit = useCallback(
    (
      side: IOrderCreate['side'],
      options?: { onError?: (error: AppError) => void },
    ) => {
      try {
        const payload = buildOrderPayload(side);
        mutation.mutate(payload, options);
      } catch (error) {
        if (options?.onError) {
          options.onError(error as AppError);
        }
      }
    },
    [mutation, openOrderLogger],
  );

  const submitLong = useCallback(
    (opts?: { onError?: (e: any) => void }) => submit('LONG', opts),
    [submit],
  );
  const submitShort = useCallback(
    (opts?: { onError?: (e: any) => void }) => submit('SHORT', opts),
    [submit],
  );

  return useMemo(
    () => ({
      submitLong,
      submitShort,
      isSubmitting: mutation.isPending,
      error: mutation.error,
    }),
    [submitLong, submitShort, mutation.isPending, mutation.error],
  );
};

export const useClosePosition = () => {
  const queryClient = useQueryClient();
  const queryKey = ['market-feed', 'positions'];
  const closePositionLogger = useMemo(
    () => createUILogger('Market:ClosePosition'),
    [],
  );
  return useMutation({
    mutationFn: (id: string) => {
      closePositionLogger.info('Closing position requested', { id });
      return closePosition(id);
    },
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.filter((item: IPosition) => item.id !== id),
          })),
        };
      });
    },
    onSettled: (_data, id) => {
      closePositionLogger.info('Position closed', { id });
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'positions'] });
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'trades'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error, id) => {
      closePositionLogger.error('Close position failed', { id, error });
    },
  });
};

export const useCloseOrder = () => {
  const queryClient = useQueryClient();
  const queryKey = ['market-feed', 'orders'];
  const closeOrderLogger = useMemo(
    () => createUILogger('Market:CloseOrder'),
    [],
  );
  return useMutation({
    mutationFn: (id: string) => {
      closeOrderLogger.info('Closing order requested', { id });
      return closeOrder(id);
    },
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.filter((item: IOrder) => item.id !== id),
          })),
        };
      });
    },
    onSettled: (_data, id) => {
      closeOrderLogger.info('Order closed', { id });
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error, id) => {
      closeOrderLogger.error('Close order failed', { id, error });
    },
  });
};

export const useCloseAllPositions = () => {
  const queryClient = useQueryClient();
  const closeAllLogger = useMemo(
    () => createUILogger('Market:CloseAllPositions'),
    [],
  );

  const queryKey = ['market-feed', 'positions'];

  const mutation = useMutation({
    mutationFn: (side?: CloseAllSide) => {
      closeAllLogger.info('Closing all positions requested', {
        side: side ?? null,
      });
      return closeAllPositions(side);
    },

    // --- SADELEŞTİRİLMİŞ OPTIMISTIC UPDATE ---
    onMutate: async side => {
      // 1. Çakışmaları durdur
      await queryClient.cancelQueries({ queryKey });

      // 2. "Previous Data" yedeği almıyoruz.
      // Sadece UI'ı anında güncelliyoruz (Hız hissi için).
      queryClient.setQueryData(queryKey, (oldData: any) => {
        if (!oldData) return oldData;

        // Infinite Query yapısına uygun filtreleme
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => {
            let newData = [];

            if (!side) {
              // Close All -> Hepsini sil
              newData = [];
            } else {
              // Close Long/Short -> Sadece kalması gerekenleri tut
              newData = page.data.filter(
                (item: IPosition) => item.side !== side,
              );
            }

            return { ...page, data: newData };
          }),
        };
      });

      // return { previousData } YOK
    },

    onError: (error, side) => {
      // Rollback yapmıyoruz, sadece logluyoruz.
      // Zaten onSettled çalışınca doğru veri geri gelecek.
      closeAllLogger.error('Close all positions failed', {
        side: side ?? null,
        error,
      });
    },

    onSettled: (_data, _error, side) => {
      closeAllLogger.info('All positions closed settled', {
        side: side ?? null,
      });
      // Hata olsa da olmasa da sunucudan en güncel hali çek
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'trades'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });

  const closeAll = useCallback(() => mutation.mutate(undefined), [mutation]);
  const closeLong = useCallback(() => mutation.mutate('LONG'), [mutation]);
  const closeShort = useCallback(() => mutation.mutate('SHORT'), [mutation]);

  return useMemo(
    () => ({
      closeAll,
      closeLong,
      closeShort,
      isClosing: mutation.isPending,
      error: mutation.error,
    }),
    [closeAll, closeLong, closeShort, mutation.isPending, mutation.error],
  );
};

export const useHarvestProfitsCost = () =>
  useQuery<HarvestPreview>({
    queryKey: ['harvest-profits-cost'],
    queryFn: async () => {
      return await getHarvestProfitsCost();
    },
    staleTime: 1000 * 30,
  });

export const useHarvestProfits = () => {
  const queryClient = useQueryClient();
  const uid = useAuthStore.getState().user?.uid;
  return useMutation({
    mutationFn: async () => {
      await harvestOpenPositionsProfits();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'positions'] });
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['wallet', uid] });
      queryClient.invalidateQueries({ queryKey: ['harvest-profits-cost'] });
    },
  });
};

type AddOrderVariables = {
  id: string;
  order: IAddOrderToPosition;
};

export const useAddOrderToPosition = (
  options?: UseMutationOptions<IPosition, Error, AddOrderVariables>,
) => {
  const queryClient = useQueryClient();
  const queryKey = ['market-feed', 'positions'];

  return useMutation({
    mutationFn: ({ id, order }: AddOrderVariables) =>
      addOrderToPosition(id, order),

    onMutate: async ({ id, order }) => {
      await queryClient.cancelQueries({ queryKey });

      queryClient.setQueryData(queryKey, (oldData: any) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.map((item: IPosition) => {
              if (item.id === id) {
                return { ...item, ...order };
              }
              return item;
            }),
          })),
        };
      });
    },

    onError: _err => {
      console.error('Add order to position failed (Optimistic UI)');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    ...options,
  });
};

export const useAddOrderToOrder = (
  options?: UseMutationOptions<IOrder, Error, AddOrderVariables>,
) => {
  const queryClient = useQueryClient();
  const queryKey = ['market-feed', 'orders'];

  return useMutation({
    mutationFn: ({ id, order }: AddOrderVariables) =>
      addOrderToOrder(id, order),
    onMutate: async ({ id, order }) => {
      await queryClient.cancelQueries({ queryKey });

      queryClient.setQueryData(queryKey, (oldData: any) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.map((item: IOrder) => {
              if (item.id === id) {
                return { ...item, ...order };
              }
              return item;
            }),
          })),
        };
      });
    },

    onError: _err => {
      console.error('Add order to order failed (Optimistic UI)');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    ...options,
  });
};
