import {
  getLFAGameItems,
  getEquippedLFAItems,
  equipItem,
  unequipItem,
} from '../../services/inventory/inventory.service';
import {
  EquipItemPayload,
  ILFAGameItem,
} from '../../services/inventory/inventory.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import {
  getLfaBadgeStatus,
  getLfaBadgeSlot,
  selectLfaBadgePassive,
} from '../../services/lfa/lfa.service';
import { useEffect } from 'react';
import { useLFAStore, EquippedItemMap } from '../../store/LFA/LFAStore';

// ============================================================
// INVENTORY HOOKS
// ============================================================

export const useLFAGameItems = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['user-items', uid, 'lfa'],
    queryFn: () => getLFAGameItems(uid!),
    enabled: !!uid,
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Equipped LFA itemleri çeker ve LFAStore'a senkronize eder.
 */
export const useEquippedLFAItems = (enabled = true) => {
  const uid = useAuthStore(state => state.user?.uid);
  const setEquippedItems = useLFAStore(state => state.setEquippedItems);

  const query = useQuery({
    queryKey: ['equipped-items', uid, 'lfa'],
    queryFn: () => getEquippedLFAItems(uid!),
    enabled: !!uid && enabled,
    staleTime: 1000 * 60 * 5,
  });

  // Equipped items değişince store'u güncelle (itemCode → level map)
  useEffect(() => {
    if (query.data?.data) {
      const map: EquippedItemMap = {};
      query.data.data.forEach((item: ILFAGameItem) => {
        if (item.equippedSlot !== null) {
          map[item.itemCode] = item.level ?? 0;
        }
      });
      setEquippedItems(map);
    }
  }, [query.data, setEquippedItems]);

  return query;
};

// ============================================================
// EQUIP / UNEQUIP MUTATIONS
// ============================================================

export const useEquipItem = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Omit<EquipItemPayload, 'gameSlug'> & { slot: number },
    ) => equipItem(uid!, { ...payload, gameSlug: 'lfa' }),
    onSuccess: () => {
      console.log('[BADGE_DEBUG] equip onSuccess → invalidating lfa-badge');
      queryClient.invalidateQueries({
        queryKey: ['equipped-items', uid, 'lfa'],
      });
      queryClient.invalidateQueries({ queryKey: ['user-items', uid, 'lfa'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
    },
  });
};

export const useUnequipItem = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slot: number) => unequipItem(uid!, 'lfa', slot),
    onSuccess: () => {
      console.log('[BADGE_DEBUG] unequip onSuccess → invalidating lfa-badge');
      queryClient.invalidateQueries({
        queryKey: ['equipped-items', uid, 'lfa'],
      });
      queryClient.invalidateQueries({ queryKey: ['user-items', uid, 'lfa'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
    },
  });
};

// ============================================================
// CLAIM / SUBMIT / STATS — SİLİNDİ (KARAR 73). Ultimate ödülü, skor ve MR
// sunucuda hesaplanır; istemci `lfa:action` yollar (`store/LFA/lfaSoket.ts`),
// cüzdan `p1xEarned` gelince REST'ten yeniden okunur (`LfaSoketKoprusu`).
// ============================================================

// ============================================================
// BADGE STATUS
// ============================================================

export const useBadgeStatus = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['lfa-badge', uid],
    queryFn: () => getLfaBadgeStatus(),
    enabled: !!uid,
    staleTime: 1000 * 60 * 2,
  });
};

// ============================================================
// BADGE PASSIVE (KARAR 67) — seçici yalnız sahip olunanları listeler
// ============================================================

export const useLfaBadgeSlot = (enabled: boolean) => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['lfa-badge-slot', uid],
    queryFn: () => getLfaBadgeSlot(),
    enabled: !!uid && enabled,
  });
};

export const useSelectLfaBadgePassive = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemCode: string) => selectLfaBadgePassive(itemCode),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-badge-slot'] });
    },
  });
};
