import {
  getEnvanterHaritasi,
  getLfaKunye,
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
  getAllBadgeSlots,
  getLfaBadgeStatus,
  getLfaBadgeSlot,
  selectLfaBadgePassive,
} from '../../services/lfa/lfa.service';
import { useEffect } from 'react';
import { fx } from '../../sk/fx/fx';
import { kademeBilgisi } from '../../sk/ekranlar/defterler/sicil/envanter';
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
 * Envanter haritası (sahip olunan VE olunmayan her ACTIVE eşya + kazanım kanalları).
 * KARAR 106: LFA Classic "sahip değilsin" kartları ve kanal satırı buradan.
 */
export const useEnvanterHaritasi = (enabled = true) => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['items-harita', uid],
    queryFn: () => getEnvanterHaritasi(uid!),
    enabled: !!uid && enabled,
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * LFA künyesi (KARAR 106 S3 · 109): kartın stat cümlesi sunucudan, motorun okuduğu sayıyla.
 * Kuşan/çıkar seviyeyi değiştirebilir → aşağıdaki mutasyonlar bu anahtarı da tazeler.
 */
export const useLfaKunye = (enabled = true) => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['items-kunye-lfa', uid],
    queryFn: () => getLfaKunye(uid!),
    enabled: !!uid && enabled,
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

/**
 * Kuşanma isteği + hissin girdisi. `level` / `itemCode` sunucuya GİTMEZ: yalnız iOS
 * `LFAViewModel.equipItem(tier:itemCode:)`ın başarı seremonisini seçer.
 */
export type EsyaKusanma = Omit<EquipItemPayload, 'gameSlug'> & { level?: number | null; itemCode?: string };

export const useEquipItem = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userItemId, slot }: EsyaKusanma) =>
      equipItem(uid!, { userItemId, slot, gameSlug: 'lfa' }),
    onSuccess: (_veri, girdi) => {
      // iOS LFAViewModel.equipItem başarısı: `playEquip(tier:itemCode:)` + `HapticManager.fire(.success)`.
      // Hiss burada (ekranda değil): yük sheet'i · LFA · donanım ekranı aynı seremoniyi alır.
      fx.kusanma(kademeBilgisi(girdi.level ?? 0).tier, girdi.itemCode);
      fx.his('agirBasari');
      console.log('[BADGE_DEBUG] equip onSuccess → invalidating lfa-badge');
      queryClient.invalidateQueries({
        queryKey: ['equipped-items', uid, 'lfa'],
      });
      queryClient.invalidateQueries({ queryKey: ['user-items', uid, 'lfa'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
      queryClient.invalidateQueries({ queryKey: ['items-kunye-lfa', uid] });
    },
  });
};

export const useUnequipItem = () => {
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slot: number) => unequipItem(uid!, 'lfa', slot),
    onSuccess: () => {
      // iOS LFAViewModel.unequipItem: `playEnhanced(.unequip)` + `HapticManager.fire(.rigid)` — çıkarmak kazanım değil.
      fx.eylem('unequip', 'rigid');
      console.log('[BADGE_DEBUG] unequip onSuccess → invalidating lfa-badge');
      queryClient.invalidateQueries({
        queryKey: ['equipped-items', uid, 'lfa'],
      });
      queryClient.invalidateQueries({ queryKey: ['user-items', uid, 'lfa'] });
      queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
      queryClient.invalidateQueries({ queryKey: ['items-kunye-lfa', uid] });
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

/**
 * Üç rozet yuvası (iOS `LFAViewModel.fetchAllBadgeSlots`, Activity EQUIPMENT — Blok 147).
 * Anahtar `['lfa-badge', uid, 'yuvalar']`: kuşan/çıkar/pasif seçimi `['lfa-badge']`ı
 * tazelediğinde yuvalar da tazelenir.
 */
export const useRozetYuvalari = () => {
  const uid = useAuthStore(state => state.user?.uid);
  return useQuery({
    queryKey: ['lfa-badge', uid, 'yuvalar'],
    queryFn: () => getAllBadgeSlots(),
    enabled: !!uid,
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
