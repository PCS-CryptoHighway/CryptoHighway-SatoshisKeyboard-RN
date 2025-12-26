import { useQuery } from '@tanstack/react-query';
import { getItemById } from '../../services/item/item.service';
import { IItem } from '../../services/item/types';

export const useItem = (id: string) => {
  return useQuery<IItem, Error>({
    queryKey: ['item', id],
    queryFn: () => getItemById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};
