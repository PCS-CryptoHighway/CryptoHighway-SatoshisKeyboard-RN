import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import {
  getTradePairs,
  getPairsForItem,
  getMarketSnapshot,
  createLimitOrder,
  getUserOrders,
  getUserOrdersHistory,
  cancelOrder,
  marketBuy,
  marketSell,
  getMarketQuote,
  getUserTrades,
} from '../../services/marketplace/marketplace.service';
import {
  CreateLimitOrderPayload,
  MarketBuyPayload,
  MarketSellPayload,
  GetMarketQuoteParams,
  IMarketTrade,
  IMarketOrder,
} from '../../services/marketplace/marketplace.types';

// ===================== Query Keys =====================

export const marketplaceKeys = {
  all: ['marketplace'] as const,
  pairs: () => [...marketplaceKeys.all, 'pairs'] as const,
  pairsForItem: (itemId: string) =>
    [...marketplaceKeys.pairs(), itemId] as const,
  snapshot: (pairId: string) =>
    [...marketplaceKeys.all, 'snapshot', pairId] as const,
  orders: () => [...marketplaceKeys.all, 'orders'] as const,
  quote: (params: GetMarketQuoteParams) =>
    [...marketplaceKeys.all, 'quote', params] as const,
};

// ===================== Queries =====================

/**
 * Tüm aktif trade pair'leri listeler
 */
export const useTradePairs = () => {
  return useQuery({
    queryKey: marketplaceKeys.pairs(),
    queryFn: async () => {
      const result = await getTradePairs();
      return result.data;
    },
    staleTime: 15_000, // 15 saniye
  });
};

/**
 * Belirli bir item için mevcut trade pair'leri listeler
 */
export const usePairsForItem = (baseItemId: string | null) => {
  return useQuery({
    queryKey: marketplaceKeys.pairsForItem(baseItemId ?? ''),
    queryFn: async () => {
      const result = await getPairsForItem(baseItemId!);
      return result.data;
    },
    enabled: !!baseItemId,
    staleTime: 15_000,
  });
};

/**
 * Bir paritenin anlık order book durumu (polling için)
 */
export const useMarketSnapshot = (
  pairId: string | null,
  options?: { refetchInterval?: number },
) => {
  return useQuery({
    queryKey: marketplaceKeys.snapshot(pairId ?? ''),
    queryFn: () => getMarketSnapshot(pairId!),
    enabled: !!pairId,
    refetchInterval: options?.refetchInterval ?? 5000, // 5 saniye polling
  });
};

/**
 * Kullanıcının emirlerini listeler
 */
export const useUserOrders = () => {
  return useQuery({
    queryKey: marketplaceKeys.orders(),
    queryFn: async () => {
      const result = await getUserOrders();
      return result.data;
    },
    staleTime: 10_000,
  });
};

/**
 * İşlem öncesi fiyat tahmini
 */
export const useMarketQuote = (params: GetMarketQuoteParams | null) => {
  return useQuery({
    queryKey: marketplaceKeys.quote(params!),
    queryFn: () => getMarketQuote(params!),
    enabled: !!params && params.quantity > 0,
    staleTime: 5_000,
  });
};

/**
 * Kullanıcının trade geçmişini listeler (Cursor Pagination)
 */
export const useUserTrades = () => {
  return useInfiniteQuery({
    queryKey: ['user-trades'],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      getUserTrades({ cursor: pageParam ?? undefined, limit: 20 }),
    getNextPageParam: (lastPage: {
      data: IMarketTrade[];
      cursor: string | null;
    }) => (lastPage.data?.length ? lastPage.cursor : undefined),
  });
};

/**
 * Kullanıcının emir geçmişini listeler (Cursor Pagination)
 */
export const useUserOrdersHistory = (enabled = true) => {
  return useInfiniteQuery({
    queryKey: ['user-orders-history'],
    initialPageParam: null as string | null,
    enabled,
    queryFn: ({ pageParam }) =>
      getUserOrdersHistory({
        cursor: pageParam ?? undefined,
        limit: 10,
        sort: 'createdAt:desc',
      }),
    getNextPageParam: (lastPage: {
      data: IMarketOrder[];
      meta: { nextCursor: string | null; hasNextPage: boolean };
    }) => (lastPage.meta?.hasNextPage ? lastPage.meta.nextCursor : undefined),
  });
};

// ===================== Mutations =====================

/**
 * Limit order oluşturma
 */
export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLimitOrderPayload) => createLimitOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.orders() });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: ['wallet'] }); // Bakiye güncellemesi (blocked/available)
      queryClient.invalidateQueries({ queryKey: ['user-items'] }); // Envanter güncellemesi (locked balance)
    },
  });
};

/**
 * Emir iptal etme
 */
export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) => cancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.orders() });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: ['wallet'] }); // Bakiye iadesi
    },
  });
};

/**
 * Market fiyatından satın alma
 */
export const useMarketBuy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MarketBuyPayload) => marketBuy(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: ['user-items'] }); // Inventory update
      queryClient.invalidateQueries({ queryKey: ['wallet'] }); // Bakiye güncellemesi
    },
  });
};

/**
 * Market fiyatından satma
 */
export const useMarketSell = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MarketSellPayload) => marketSell(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: ['user-items'] }); // Inventory update
      queryClient.invalidateQueries({ queryKey: ['wallet'] }); // Bakiye güncellemesi
    },
  });
};
