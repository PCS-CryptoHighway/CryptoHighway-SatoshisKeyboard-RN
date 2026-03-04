import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getRefinementPreview,
  refineItem,
} from '../../services/refinement/refinement.service';
import { RefineItemPayload } from '../../services/refinement/refinement.types';

export const refinementKeys = {
  all: ['refinement'] as const,
  preview: (userItemId: string) =>
    [...refinementKeys.all, 'preview', userItemId] as const,
};

/**
 * Belirli bir item'in refinement maliyet ve detaylarını getirir.
 */
export const useRefinementPreview = (userItemId: string | null) => {
  return useQuery({
    queryKey: refinementKeys.preview(userItemId ?? ''),
    queryFn: () => getRefinementPreview(userItemId!),
    enabled: !!userItemId,
    // Preview verisi anlık değişebilir (para veya level değişince), bu yüzden staleTime 0
    staleTime: 0,
  });
};

/**
 * Refine işlemini gerçekleştirir.
 */
export const useRefine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RefineItemPayload) => refineItem(payload),
    onSuccess: (_, variables) => {
      // Başarılı olduğunda, item'in yeni halini almak için inventory ve cüzdan güncellenmeli
      queryClient.invalidateQueries({
        queryKey: refinementKeys.preview(variables.userItemId),
      });
      queryClient.invalidateQueries({ queryKey: ['user-items'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};
