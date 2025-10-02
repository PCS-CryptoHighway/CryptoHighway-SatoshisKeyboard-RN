import { getProfile, getWallet } from '../../services/profile/profile.service';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { IProfile, IWallet } from '../../services/profile/profile.types';
import { AppError } from '../../utils/error';

export const useProfile = () => {
  const user = useAuthStore(state => state.user);
  return useQuery<IProfile | null, AppError>({
    queryKey: ['profile', user?.uid],
    queryFn: async () => {
      const { data, error } = await getProfile(user?.uid ?? '');
      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    enabled: !!user?.uid,
  });
};

export const useWallet = () => {
  const user = useAuthStore(state => state.user);
  return useQuery<IWallet, AppError>({
    queryKey: ['wallet', user?.uid],
    queryFn: async () => {
      return await getWallet(user?.uid ?? '');
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    enabled: !!user?.uid,
  });
};
