import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '../utils/error.ts';
import { ICurrentSignal } from '../services/signal/signal.types.ts';
import {
  applySignal,
  getCurrentSignal,
} from '../services/signal/signal.service.ts';

export const CURRENT_SIGNAL_QUERY_KEY = ['signal', 'current'];

export const useCurrentSignal = () =>
  useQuery<ICurrentSignal, AppError>({
    queryKey: CURRENT_SIGNAL_QUERY_KEY,
    queryFn: getCurrentSignal,
  });

export const useApplySignal = () => {
  const queryClient = useQueryClient();

  return useMutation<ICurrentSignal, AppError, void>({
    mutationFn: () => applySignal(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_SIGNAL_QUERY_KEY });
    },
  });
};
