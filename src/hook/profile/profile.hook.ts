import {
  deleteAccount,
  getProfile,
  getWallet,
  changeAvatar,
} from '../../services/profile/profile.service';
import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { IProfile, IWallet } from '../../services/profile/profile.types';
import { AppError } from '../../utils/error';
import {
  getFriends,
  getFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
} from '../../services/friend/friend.service';
import { IFriend, IFriendRequest } from '../../services/friend/friend.types';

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

export const useChangeAvatar = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation<void, AppError, string>({
    mutationFn: async (avatarUrl: string) => {
      return await changeAvatar(user?.uid ?? '', avatarUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.uid] });
    },
  });
};

export const useWallet = () => {
  const user = useAuthStore(state => state.user);
  return useQuery<IWallet, AppError>({
    queryKey: ['wallet', user?.uid],
    queryFn: async () => {
      return await getWallet(user?.uid ?? '');
    },
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 30,
    refetchInterval: 1000 * 30,
    refetchIntervalInBackground: false,
    enabled: !!user?.uid,
  });
};

export const useFriends = () => {
  const user = useAuthStore(state => state.user);
  return useInfiniteQuery<{ data: IFriend[]; cursor?: string }, AppError>({
    queryKey: ['friends', user?.uid],
    queryFn: async ({ pageParam }) => {
      const result = await getFriends({
        cursor: pageParam as string | undefined,
        limit: 20,
      });
      return { data: result.data, cursor: result.cursor };
    },
    getNextPageParam: lastPage => lastPage.cursor,
    initialPageParam: undefined as string | undefined,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    enabled: !!user?.uid,
  });
};

export const useFriendRequests = () => {
  const user = useAuthStore(state => state.user);
  return useInfiniteQuery<
    { data: IFriendRequest[]; cursor?: string },
    AppError
  >({
    queryKey: ['friendRequests', user?.uid],
    queryFn: async ({ pageParam }) => {
      const result = await getFriendRequests({
        cursor: pageParam as string | undefined,
        limit: 20,
      });
      return { data: result.data, cursor: result.cursor };
    },
    getNextPageParam: lastPage => lastPage.cursor,
    initialPageParam: undefined as string | undefined,
    staleTime: 1000 * 60 * 2, // Friend requests daha sık güncellenmeli
    gcTime: 1000 * 60 * 10,
    enabled: !!user?.uid,
  });
};

export const useAcceptFriendRequest = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation<IFriend, AppError, string>({
    mutationFn: async (requestId: string) => {
      return await acceptFriendRequest(requestId);
    },
    onSuccess: () => {
      // Friend requests listesini invalidate et
      queryClient.invalidateQueries({
        queryKey: ['friendRequests', user?.uid],
      });
      // Friends listesini invalidate et (yeni arkadaş eklendi)
      queryClient.invalidateQueries({ queryKey: ['friends', user?.uid] });
    },
  });
};

export const useRejectFriendRequest = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation<void, AppError, string>({
    mutationFn: async (requestId: string) => {
      return await rejectFriendRequest(requestId);
    },
    onSuccess: () => {
      // Friend requests listesini invalidate et
      queryClient.invalidateQueries({
        queryKey: ['friendRequests', user?.uid],
      });
    },
  });
};

export const useDeleteAccount = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  return useMutation<void, AppError>({
    mutationFn: async () => {
      return await deleteAccount(user?.uid ?? '');
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
};
