import { useMutation, useQueryClient } from '@tanstack/react-query';
import { click } from '../services/click/click.service';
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

        const currentTotalBalance = parseFloat(oldData.usdBalance || '0');
        const newTotalBalance = currentTotalBalance + 1;

        const targetPoolName =
          oldData.mode === 'ISOLATED' ? 'ACTIVITY' : 'MAIN';

        return {
          ...oldData,
          usdBalance: newTotalBalance.toString(),
          poolBalances: oldData.poolBalances?.map(pool => {
            if (pool.pool === targetPoolName) {
              return {
                ...pool,
                usdBalance: (parseFloat(pool.usdBalance || '0') + 1).toString(),
              };
            }
            return pool;
          }),
        };
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};
