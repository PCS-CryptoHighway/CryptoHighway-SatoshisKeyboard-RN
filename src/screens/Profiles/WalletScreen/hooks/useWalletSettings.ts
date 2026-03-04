import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../../store/authStore';
import { AppError } from '../../../../utils/error';
import { walletScreenService } from '../services/walletScreen.service';
import {
  SetWalletDistributionPayload,
  SetWalletModePayload,
  WalletDistributionResponse,
} from '../types';
import { IWallet } from '../../../../services/profile/profile.types';

export const useWalletSettings = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const walletKey = ['wallet', user?.uid] as const;

  const refreshWallet = async () => {
    await queryClient.invalidateQueries({ queryKey: walletKey });
    await queryClient.refetchQueries({ queryKey: walletKey, type: 'active' });
  };

  const setModeMutation = useMutation<IWallet, AppError, SetWalletModePayload>({
    mutationFn: walletScreenService.setWalletMode,
    onSuccess: async data => {
      queryClient.setQueryData<IWallet>(walletKey, prev => ({
        ...(prev ?? data),
        ...data,
      }));
      await refreshWallet();
    },
  });

  const setDistributionMutation = useMutation<
    WalletDistributionResponse,
    AppError,
    SetWalletDistributionPayload
  >({
    mutationFn: walletScreenService.setDistribution,
    onSuccess: async () => {
      await refreshWallet();
    },
  });

  return {
    setModeMutation,
    setDistributionMutation,
  };
};
