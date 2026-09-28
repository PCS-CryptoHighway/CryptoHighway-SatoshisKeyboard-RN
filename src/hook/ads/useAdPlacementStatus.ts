import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import {
  getAdPlacementStatuses,
  MAGAZA_RAYI_PLACEMENTLARI,
} from '../../services/ads/adReward.service';
import type { AdPlacementStatus } from '../../services/ads/adReward.service';

/**
 * Sunucunun reklam hükmü — kart yalnız `available` placement için çizilir.
 *
 * `undefined` = HENÜZ SORULMADI / sorulamadı ⇒ hiçbir kart çizilmez
 * (fail-closed; iOS `sunucuDurumu == nil` ikizi). Boş liste = bayrak kapalı
 * ya da bugün hak yok ⇒ yine kart yok. Sayı uydurulmaz.
 */
export const useAdPlacementStatus = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const query = useQuery({
    queryKey: ['ad-reward-status', uid],
    queryFn: getAdPlacementStatuses,
    enabled: !!uid,
    staleTime: 30_000,
  });

  const magazaRayi: AdPlacementStatus[] = (query.data ?? []).filter(
    p => p.available && MAGAZA_RAYI_PLACEMENTLARI.has(p.code),
  );

  return {
    /** Sorulmadıysa `undefined`; sorulduysa (boş olabilir) liste. */
    statuses: query.data,
    magazaRayi,
    refetch: query.refetch,
    isLoading: query.isLoading,
  };
};
