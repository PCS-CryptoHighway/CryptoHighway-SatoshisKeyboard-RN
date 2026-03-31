import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../../store/authStore';
import { AppError } from '../../../../utils/error';
import { walletScreenService } from '../services/walletScreen.service';
import { SetStrategyModePayload } from '../types';
import { IWallet } from '../../../../services/profile/profile.types';

export const useStrategyMode = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const walletKey = ['wallet', user?.uid] as const;

  return useMutation<IWallet, AppError, SetStrategyModePayload>({
    mutationFn: walletScreenService.setStrategyMode,
    onSuccess: data => {
      queryClient.setQueryData<IWallet>(walletKey, prev => ({
        ...(prev ?? data),
        ...data,
      }));
      queryClient.invalidateQueries({ queryKey: walletKey });
    },
  });
};
