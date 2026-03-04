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
  LFAClaimPayload,
  LFASubmitPayload,
} from '../../services/lfa/lfa.types';
import {
  getUserLfaStats,
  lfaClaim,
  lfaSubmit,
} from '../../services/lfa/lfa.service';
import { useEffect } from 'react';
import { useLFAStore, EquippedItemMap } from '../../store/LFA/LFAStore';
import { calcLFAItemStats, ITEM_CODES } from '../../constants/items';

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
      queryClient.invalidateQueries({
        queryKey: ['equipped-items', uid, 'lfa'],
      });
      queryClient.invalidateQueries({ queryKey: ['user-items', uid, 'lfa'] });
    },
  });
};

export const useUnequipItem = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slot: number) => unequipItem(uid!, 'lfa', slot),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['equipped-items', uid, 'lfa'],
      });
      queryClient.invalidateQueries({ queryKey: ['user-items', uid, 'lfa'] });
    },
  });
};

// ============================================================
// CLAIM — ULTIMATE_MASTER çarpanı store'da hesaplanır
// ============================================================

export const useLFAClaim = () => {
  const queryClient = useQueryClient();
  const claimStore = useLFAStore(state => state.claim);

  return useMutation({
    mutationFn: async (_payload: LFAClaimPayload) => {
      // Store'da claim() zaten ULTIMATE_MASTER çarpanını uygular ve final combo döner
      const finalCombo = claimStore();
      if (finalCombo <= 0) return { skipped: true };
      return lfaClaim({ combo: finalCombo });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};

// ============================================================
// SUBMIT — MUGETSU_MASTER çarpanı frontend'de uygulanır
// ============================================================

export const useLFASubmit = () => {
  const queryClient = useQueryClient();
  const equippedItems = useLFAStore(state => state.equippedItems);

  return useMutation({
    mutationFn: (payload: LFASubmitPayload) => {
      let finalMr = payload.mr;

      // MUGETSU_MASTER equipped ise mr çarpanı uygula
      const mugetsuLevel = equippedItems[ITEM_CODES.MUGETSU_MASTER];
      if (mugetsuLevel !== undefined) {
        const stats = calcLFAItemStats(ITEM_CODES.MUGETSU_MASTER, mugetsuLevel);
        if (stats?.mugetsuMultiplier) {
          finalMr = payload.mr * stats.mugetsuMultiplier;
        }
      }

      return lfaSubmit({ score: payload.score, mr: finalMr });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-stats'] });
    },
  });
};

// ============================================================
// LFA STATS
// ============================================================

export const useUserLfaStats = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['lfa-stats', uid],
    queryFn: () => getUserLfaStats(),
    enabled: !!uid,
  });
};
