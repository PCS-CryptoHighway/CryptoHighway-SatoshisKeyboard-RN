import { useInfiniteQuery } from '@tanstack/react-query';
import { getUserItems } from '../../services/inventory/inventory.service';
import { useAuthStore } from '../../store/authStore';

export const useUserItems = () => {
  const user = useAuthStore(state => state.user);
  return useInfiniteQuery({
    queryKey: ['user-items', user?.uid],
    initialPageParam: '',
    queryFn: async ({ pageParam }) => {
      const { data, cursor, limit } = await getUserItems(user?.uid ?? '', {
        cursor: pageParam,
        limit: 20,
      });
      return { data, cursor, limit };
    },
    getNextPageParam: lastPage =>
      lastPage.data.length > 0 ? lastPage.cursor : undefined,
  });
};
