import {
  useMutation,
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { AppError } from '../../../../../utils/error';
import { ICurrentSignal, ISignalCard, IPaginatedResponse } from '../services/signal.types';
import {
  applySignal,
  getCurrentSignal,
  getSignalPositions,
  getSignalHistory,
  getSignalCards,
} from '../services/signal.service';
import { useAuthStore } from '../../../../../store/authStore';

export const CURRENT_SIGNAL_QUERY_KEY = ['signal', 'current'];
export const SIGNAL_POSITIONS_QUERY_KEY = ['signal', 'positions'];

export const useCurrentSignal = () => {
  const userId = useAuthStore(state => state.user?.uid);

  return useQuery<ICurrentSignal, AppError>({
    queryKey: [...CURRENT_SIGNAL_QUERY_KEY, userId],
    queryFn: () => getCurrentSignal(),
    enabled: !!userId,
  });
};

export const useApplySignal = () => {
  const queryClient = useQueryClient();
  const queryKey = SIGNAL_POSITIONS_QUERY_KEY;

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
    // eslint-disable-next-line handle-callback-err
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
      queryClient.invalidateQueries({ queryKey: ['market-feed', 'positions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useSignalPositions = () => {
  const userId = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: [...SIGNAL_POSITIONS_QUERY_KEY, userId],
    queryFn: async () => {
      const result = await getSignalPositions();
      return result;
    },
    enabled: !!userId,
  });
};

type SignalHistoryParams = {
  from?: string;
  to?: string;
  includeCurrent?: boolean;
  enabled?: boolean;
};

export const useSignalHistory = (params: SignalHistoryParams = {}) => {
  const userId = useAuthStore(state => state.user?.uid);

  return useInfiniteQuery<IPaginatedResponse<ICurrentSignal>, AppError>({
    queryKey: ['signal', 'history', userId, params.from, params.to],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      getSignalHistory({
        cursor: pageParam as string | undefined,
        limit: 20,
        from: params.from,
        to: params.to,
        includeCurrent: params.includeCurrent,
      }),
    getNextPageParam: lastPage => lastPage.cursor ?? undefined,
    enabled: (params.enabled ?? true) && !!userId,
  });
};

export const useSignalCards = (params: SignalHistoryParams = {}) => {
  const userId = useAuthStore(state => state.user?.uid);

  return useInfiniteQuery<IPaginatedResponse<ISignalCard>, AppError>({
    queryKey: ['signal', 'cards', userId, params.from, params.to],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      getSignalCards({
        cursor: pageParam as string | undefined,
        limit: 20,
        from: params.from,
        to: params.to,
        includeCurrent: params.includeCurrent,
      }),
    getNextPageParam: lastPage => lastPage.cursor ?? undefined,
    enabled: (params.enabled ?? true) && !!userId,
  });
};
