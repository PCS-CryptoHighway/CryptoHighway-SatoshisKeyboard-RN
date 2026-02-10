import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getShowcase, updateShowcase } from '../services/showcase.service';

export const useShowcaseQuery = () => {
  return useQuery({
    queryKey: ['showcase'],
    queryFn: getShowcase,
  });
};

export const useShowcaseMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateShowcase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['showcase'] });
    },
  });
};
