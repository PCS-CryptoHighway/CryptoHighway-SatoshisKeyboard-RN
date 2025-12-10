import { useMutation, useQueryClient } from '@tanstack/react-query';
import { click } from '../services/click/click.service';
import { AppError } from '../utils/error';
import { useAuthStore } from '../store/authStore';
import { IWallet } from '../services/profile/profile.types';

export const useClick = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  const queryKey = ['wallet', user?.uid];

  return useMutation({
    mutationFn: async () => {
      await click();
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<IWallet | undefined>(queryKey, oldData => {
        if (!oldData) return oldData;
        const currentBalance = parseFloat(oldData.usdBalance || '0');
        const newBalance = currentBalance + 1;
        return {
          ...oldData,
          usdBalance: newBalance.toString(),
        };
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};
