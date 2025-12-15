import { getLFAGameItems } from '../../services/inventory/inventory.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { apiClient } from '../../services/apiClient';
import { createUILogger } from '../../utils/logger';
import { toAppError } from '../../utils/error';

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
    },
  });
};

interface LFAClaimPayload {
  combo: number;
}

const lfaClaim = async (payload: LFAClaimPayload) => {
  const { error } = await apiClient.post(`lfa/claim`, {
    combo: payload.combo,
  });
  if (error) {
    logger.error('lfaClaim error', error);
    throw toAppError(error);
  }
  logger.info('lfaClaim success', { payload });
  return;
};

interface LFASubmitPayload {
  score: number;
}

const lfaSubmit = async (payload: LFASubmitPayload) => {
  const { error } = await apiClient.post(`lfa/submit`, {
    combo: payload.score,
  });
  if (error) {
    logger.error('lfaSubmit error', error);
    throw toAppError(error);
  }
  logger.info('lfaSubmit success', { payload });
  return;
};
