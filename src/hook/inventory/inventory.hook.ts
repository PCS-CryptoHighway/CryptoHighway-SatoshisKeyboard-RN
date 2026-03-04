import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  getUserItemByCode,
  getUserItems,
} from '../../services/inventory/inventory.service';
import { useAuthStore } from '../../store/authStore';
import { ItemCode } from '../../constants/items';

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

/**
 * Belirli bir itemCode'a sahip kullanıcı itemini getirir.
 * Örnek: useUserItem('GOLD') --- kullanıcının altın miktarını verir.
 */
export const useUserItem = (itemCode: ItemCode | null, level: number = 0) => {
  const uid = useAuthStore(state => state.user?.uid);

  return useQuery({
    queryKey: ['user-item-by-code', uid, itemCode, level],
    queryFn: () => getUserItemByCode(uid!, itemCode!, level),
    enabled: !!uid && !!itemCode,
    staleTime: 1000 * 30, // 30 saniye cache
  });
};
