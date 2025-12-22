import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import {
  getAllCoinsWithMetadata,
  searchCoinsWithMetadata,
} from '../services/binance/binance.service';
import { BinanceTickerMetadata } from '../services/binance/binance.types';

interface UseListCoinProps {
  searchQuery: string;
  limit?: number;
}

export function useListCoin({ searchQuery, limit = 20 }: UseListCoinProps) {
  const isSearchActive = searchQuery.length > 0;
  const infiniteQuery = useInfiniteQuery({
    queryKey: ['coins', 'all'],
    queryFn: ({ pageParam = 0 }) => getAllCoinsWithMetadata(pageParam, limit),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === limit ? allPages.length : undefined;
    },
    enabled: !isSearchActive,
  });
  const searchQueryKey = ['coins', 'search', searchQuery];
  const searchQueryResult = useQuery({
    queryKey: searchQueryKey,
    queryFn: () => searchCoinsWithMetadata(searchQuery),
    enabled: isSearchActive,
  });
  const list: BinanceTickerMetadata[] = isSearchActive
    ? searchQueryResult.data ?? []
    : infiniteQuery.data?.pages.flat() ?? [];
  const isLoading = isSearchActive
    ? searchQueryResult.isLoading
    : infiniteQuery.isLoading;
  const isFetchingNextPage = infiniteQuery.isFetchingNextPage;
  return {
    list,
    isLoading,
    isFetchingNextPage,
    hasNextPage: infiniteQuery.hasNextPage,
    fetchNextPage: infiniteQuery.fetchNextPage,
    refetch: isSearchActive ? searchQueryResult.refetch : infiniteQuery.refetch,
    isError: isSearchActive ? searchQueryResult.isError : infiniteQuery.isError,
  };
}
