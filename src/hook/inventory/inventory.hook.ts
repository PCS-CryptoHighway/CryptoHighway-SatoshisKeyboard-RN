import { useInfiniteQuery } from '@tanstack/react-query';
import { getUserItems } from '../../services/inventory/inventory.service';
import { useAuthStore } from '../../store/authStore';

export const useUserItems = () => {
  const uid = useAuthStore(state => state.user?.uid);

  return useInfiniteQuery({
    queryKey: ['user-items', uid],
    initialPageParam: '',
    enabled: !!uid,
    gcTime: 0,
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getUserItems(uid!, {
        cursor: pageParam,
        limit: 20,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};
