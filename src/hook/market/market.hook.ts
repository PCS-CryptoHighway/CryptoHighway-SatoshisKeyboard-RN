import { useCallback, useMemo } from 'react';
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  IOrder,
  IOrderCreate,
  IPosition,
  ITrades,
} from '../../services/market/market.types';
import {
  closeOrder,
  closePosition,
  createOrder,
  getOrders,
  getPositions,
  getTrades,
} from '../../services/market/market.service';
import { ListParams } from '../../services/apiClient';
import { AppError } from '../../utils/error';
import { useOpenOrderStore } from '../../store/openOrderStore';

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
};

const feedFetcherMap: Record<
  MarketFeedType,
  (params: ListParams) => Promise<MarketPage<any>>
> = {
  positions: getPositions,
  orders: getOrders,
  trades: getTrades,
};

export const useMarketFeed = <T extends MarketFeedType>(type: T) =>
  useInfiniteQuery<MarketPage<MarketEntityMap[T]>>({
    queryKey: ['market-feed', type],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const fetcher = feedFetcherMap[type];
      const cursor =
        typeof pageParam === 'string' && pageParam.length > 0
          ? pageParam
          : undefined;
      const response = await fetcher({
        cursor,
        limit: MARKET_PAGE_LIMIT,
      });
      return response as MarketPage<MarketEntityMap[T]>;
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 && lastPage.cursor ? lastPage.cursor : undefined,
  });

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
  const queryClient = useQueryClient();
  const resetStore = useOpenOrderStore(state => state.reset);

  const mutation = useMutation<IOrder, AppError, IOrderCreate>({
    mutationFn: variables => createOrder(variables),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: OPEN_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      const targetFeed = variables.type === 'MARKET' ? 'positions' : 'orders';
      queryClient.invalidateQueries({
        queryKey: ['market-feed', targetFeed],
      });
      resetStore({ keepSymbol: true });
    },
  });

  const submit = useCallback(
    (side: IOrderCreate['side']) => {
      try {
        const payload = buildOrderPayload(side);
        mutation.mutate(payload);
      } catch (error) {
        console.warn('useOpenOrder submit aborted', error);
      }
    },
    [mutation],
  );

  const submitLong = useCallback(() => submit('LONG'), [submit]);
  const submitShort = useCallback(() => submit('SHORT'), [submit]);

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
  return useMutation({
    mutationFn: (id: string) => closePosition(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'positions'] });
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'trades'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useCloseOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => closeOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};
