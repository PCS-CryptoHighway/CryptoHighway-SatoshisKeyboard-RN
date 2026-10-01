import {
  useMutation,
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { AppError } from '../../../../../utils/error';
import {
  ICurrentSignal,
  ISignalCard,
  IPaginatedResponse,
  ExecuteSignalData,
  CanExecuteResponse,
  SignalProgress,
  SignalReaction,
  SignalLeaderboardType,
  SignalLeaderboardResponse,
} from '../services/signal.types';
import {
  executeSignal,
  canExecuteSignal,
  getCurrentSignal,
  getSignalPositions,
  getSignalHistory,
  getSignalCards,
  getSignalProgress,
  getSignalReactions,
  reactToSignal,
  getSignalLeaderboard,
} from '../services/signal.service';
import { useAuthStore } from '../../../../../store/authStore';
import { SheetAPI } from '../../../../../store/sheetStore';
import { useConfettiStore } from '../../../../../store/confettiStore';
import { getExecuteToastConfig } from '../utils/executeToast';
import { useRenk } from '../../../../../sk/ekran/tema';
import i18n from '../../../../../localization/i18n';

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

export const useExecuteSignal = () => {
  const queryClient = useQueryClient();
  const r = useRenk();
  const queryKey = SIGNAL_POSITIONS_QUERY_KEY;

  return useMutation<ExecuteSignalData, AppError, void>({
    mutationFn: () => executeSignal(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previousPositions = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, () => []);
      return { previousPositions };
    },
    onSuccess: data => {
      const config = getExecuteToastConfig(data.action, r);
      SheetAPI.open(
        'notice',
        {
          title: i18n.t(config.titleKey),
          autoDismissMs: 3000,
        },
        { allowBackdropClose: true },
      );
      if (config.confetti) {
        useConfettiStore.getState().fire();
      }
    },
    onError: (_err, _variables, context) => {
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
      queryClient.invalidateQueries({ queryKey: ['signal', 'progress'] });
    },
  });
};

export const useCanExecuteSignal = () => {
  const userId = useAuthStore(state => state.user?.uid);

  return useQuery<CanExecuteResponse, AppError>({
    queryKey: ['signal', 'canExecute', userId],
    queryFn: () => canExecuteSignal(),
    enabled: !!userId,
  });
};

export const useSignalProgress = () => {
  const userId = useAuthStore(state => state.user?.uid);

  return useQuery<SignalProgress, AppError>({
    queryKey: ['signal', 'progress', userId],
    queryFn: () => getSignalProgress(),
    enabled: !!userId,
  });
};

export const useSignalReactions = (signalId?: string) => {
  return useQuery<SignalReaction[], AppError>({
    queryKey: ['signal', 'reactions', signalId],
    queryFn: () => getSignalReactions(signalId!),
    enabled: !!signalId,
  });
};

export const useReactToSignal = (signalId: string) => {
  const queryClient = useQueryClient();
  const queryKey = ['signal', 'reactions', signalId];

  return useMutation<unknown, AppError, string>({
    mutationFn: (emoji: string) => reactToSignal(signalId, emoji),
    onMutate: async (emoji: string) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<SignalReaction[]>(queryKey);
      queryClient.setQueryData<SignalReaction[]>(queryKey, old => {
        if (!old) return old;
        return old.map(r =>
          r.emoji === emoji
            ? { ...r, count: r.count + 1, reacted: true }
            : r,
        );
      });
      return { previous };
    },
    onError: (_err, _emoji, context) => {
      const { previous } = context as { previous?: SignalReaction[] };
      if (previous) {
        queryClient.setQueryData(queryKey, previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
};

export const useSignalLeaderboard = (
  type: SignalLeaderboardType,
  limit: number = 50,
) => {
  return useQuery<SignalLeaderboardResponse, AppError>({
    queryKey: ['signal', 'leaderboard', type],
    queryFn: () => getSignalLeaderboard(type, limit),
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
