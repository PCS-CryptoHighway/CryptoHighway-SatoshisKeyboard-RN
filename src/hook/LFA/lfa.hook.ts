import { getLFAGameItems } from '../../services/inventory/inventory.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { createUILogger } from '../../utils/logger';
import {
  LFAClaimPayload,
  LFASubmitPayload,
} from '../../services/lfa/lfa.types';
import {
  getUserLfaStats,
  lfaClaim,
  lfaSubmit,
} from '../../services/lfa/lfa.service';

const logger = createUILogger('Hook:LFA');

export const useLFAGameItems = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['user-items', uid, 'lfa'],
    queryFn: () => getLFAGameItems(uid!),
    enabled: !!uid,
    staleTime: 1000 * 60 * 5,
  });
};

export const useLFAClaim = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LFAClaimPayload) => lfaClaim(payload),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

export const useLFASubmit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LFASubmitPayload) => lfaSubmit(payload),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-stats'] });
    },
  });
};

export const useUserLfaStats = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['lfa-stats', uid],
    queryFn: () => getUserLfaStats(),
    enabled: !!uid,
  });
};
