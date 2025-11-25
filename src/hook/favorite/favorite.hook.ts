import { useCallback, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFavorite,
  deleteFavorite,
  getFavorites,
} from '../../services/favorite/favorite.service';
import { useCoinStore, normalizeCoinSymbol } from '../../store/coinStore';

export const FAVORITES_QUERY_KEY = ['favorites'];

const fetchFavoriteSymbols = async () => {
  const favorites = await getFavorites();
  return favorites.map(favorite => normalizeCoinSymbol(favorite.coin));
};

type ToggleVariables = {
  coin: string;
  shouldFavorite: boolean;
};

export const useFavorite = () => {
  const setFavorites = useCoinStore(state => state.setFavorites);
  const applyOptimisticFavorite = useCoinStore(
    state => state.applyOptimisticFavorite,
  );
  const favorites = useCoinStore(state => state.favorites);

  const queryClient = useQueryClient();

  const favoritesQuery = useQuery({
    queryKey: FAVORITES_QUERY_KEY,
    queryFn: fetchFavoriteSymbols,
  });

  useEffect(() => {
    if (favoritesQuery.data) {
      setFavorites(favoritesQuery.data);
    }
  }, [favoritesQuery.data, setFavorites]);

  const mutation = useMutation<
    void,
    Error,
    ToggleVariables,
    { previous?: string[] | undefined }
  >({
    mutationFn: async ({ coin, shouldFavorite }) => {
      if (shouldFavorite) {
        await createFavorite({ coin });
        return;
      }
      await deleteFavorite(coin);
    },
    onMutate: async variables => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_QUERY_KEY });
      const previous = queryClient.getQueryData<string[]>(FAVORITES_QUERY_KEY);

      applyOptimisticFavorite(variables.coin, variables.shouldFavorite);

      queryClient.setQueryData<string[]>(FAVORITES_QUERY_KEY, current => {
        const currentList = current ?? previous ?? [];
        if (variables.shouldFavorite) {
          if (currentList.includes(variables.coin)) {
            return currentList;
          }
          return [...currentList, variables.coin];
        }
        return currentList.filter(symbol => symbol !== variables.coin);
      });

      return { previous };
    },
    onError: (_error, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(FAVORITES_QUERY_KEY, context.previous);
      }

      applyOptimisticFavorite(variables.coin, !variables.shouldFavorite);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: FAVORITES_QUERY_KEY });
    },
  });

  const toggleFavorite = useCallback(
    (coin: string) => {
      const normalized = normalizeCoinSymbol(coin);
      const shouldFavorite = !favorites.includes(normalized);
      mutation.mutate({ coin: normalized, shouldFavorite });
    },
    [favorites, mutation],
  );

  return {
    favorites,
    isLoading: favoritesQuery.isLoading,
    isFetching: favoritesQuery.isFetching,
    error: favoritesQuery.error,
    refetch: favoritesQuery.refetch,
    toggleFavorite,
    isToggling: mutation.isPending,
    togglingCoin: mutation.variables?.coin ?? null,
  };
};
