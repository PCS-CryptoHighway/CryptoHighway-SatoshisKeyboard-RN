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

export const useCurrentSignal = () =>
  useQuery<ICurrentSignal, AppError>({
    queryKey: CURRENT_SIGNAL_QUERY_KEY,
    queryFn: () => getCurrentSignal(),
  });

export const useApplySignal = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore(state => state.user?.uid);
  return useMutation<ICurrentSignal, AppError, void>({
    mutationFn: () => applySignal(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...SIGNAL_POSITIONS_QUERY_KEY, userId],
      });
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
  });
};
