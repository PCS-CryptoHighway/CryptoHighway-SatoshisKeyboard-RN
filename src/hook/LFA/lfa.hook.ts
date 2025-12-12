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
    queryKey: ['LFAGameItems', uid],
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
