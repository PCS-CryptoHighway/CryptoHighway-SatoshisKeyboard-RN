import { useMutation, useQueryClient } from '@tanstack/react-query';
import { click } from '../services/click/click.service';
import { AppError } from '../utils/error';
import { useAuthStore } from '../store/authStore';

export const useClick = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation<void, AppError, void>({
    mutationFn: async () => {
      await click();
    },
    onSuccess: () => {
      const queryKey = ['wallet', user?.uid];
      queryClient.setQueryData(queryKey, (oldData: any) => {
        if (!oldData) return oldData;

        const currentBalance = parseFloat(oldData.usdBalance || '0');
        const newBalance = currentBalance + 1;

        return {
          ...oldData,
          usdBalance: newBalance.toString(),
        };
      });
    },
  });
};
