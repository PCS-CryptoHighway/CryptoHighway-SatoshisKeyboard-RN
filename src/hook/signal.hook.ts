import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '../utils/error.ts';
import { ICurrentSignal } from '../services/signal/signal.types.ts';
import {
  applySignal,
  getCurrentSignal,
  getSignalPositions,
} from '../services/signal/signal.service.ts';
import { useAuthStore } from '../store/authStore.ts';

export const CURRENT_SIGNAL_QUERY_KEY = ['signal', 'current'];
export const SIGNAL_POSITIONS_QUERY_KEY = ['signal', 'positions'];

export const useCurrentSignal = () => {
  const userId = useAuthStore(state => state.user?.uid);

  return useQuery<ICurrentSignal, AppError>({
    queryKey: [...CURRENT_SIGNAL_QUERY_KEY, userId],
    queryFn: () => getCurrentSignal(),
    enabled: !!userId,
    // Prevent back-to-back refetches when navigating fast between tabs
    staleTime: 20_000,
    retry: 1,
    refetchOnReconnect: true,
    refetchOnMount: false,
  });
};

export const useApplySignal = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore(state => state.user?.uid);
  const queryKey = [...SIGNAL_POSITIONS_QUERY_KEY, userId];

  return useMutation<ICurrentSignal, AppError, void>({
    mutationFn: () => applySignal(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previousPositions = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, () => {
        return [];
      });

      return { previousPositions };
    },
    onError: (err, _variables, context) => {
      const { previousPositions } = context as {
        previousPositions: ICurrentSignal[];
      };
      if (previousPositions) {
        queryClient.setQueryData(queryKey, previousPositions);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useSignalPositions = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: [...SIGNAL_POSITIONS_QUERY_KEY, userId],
    queryFn: () => getSignalPositions(),
    enabled: !!userId,
    staleTime: 10_000,
    retry: 1,
    refetchOnReconnect: true,
    refetchOnMount: false,
  });
};
