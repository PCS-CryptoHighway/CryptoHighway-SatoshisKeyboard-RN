import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { useAuthStore } from '../authStore';

// ============== TYPES ==============

export type LaserTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type LaserType = 'cps' | 'cpt'; // CPS boosting or CPT boosting

export interface LaserConfig {
  id: LaserTier;
  name: string;
  baseCost: number;
  type: LaserType;
  value: number; // CPS or CPT boost amount
  color: string;
}

/** @deprecated RN Blok 338 (KARAR 106 · 111): Laser eşya etkisi istemcide hesaplanmaz; okuyucu 0, silme Reader. */
export type ItemType =
  | 'momentum_lens'
  | 'prism_refractor'
  | 'critical_overdrive';

/**
 * @deprecated RN Blok 338 (KARAR 106 · 111): 1.3 eşya biçimi. Yuvalar Server'dan (`useEquippedLFAItems`);
 * yalnız persist alanı `equippedItems` bu tipi taşır (cihaz kaydıyla uyum). Okuyucu 0, silme Reader.
 */
export interface LFAItem {
  id: string;
  itemCode: string;
  name: string;
  description?: string;
  imageUrl?: string;
  metadata: {
    color?: string;
    effects?: Array<{
      type: string;
      value?: number;
      chance?: number;
      multiplier?: number;
      threshold?: number;
      bonus?: number;
    }>;
  };
  equippedSlot: number | null; // null = not equipped, 0-2 = slot index
  // Derived for game logic
  isActive: boolean;
  type: ItemType;
  color: string;
}

export interface LFAGameState {
  // Core Stats
  combo: number;

  // CPS System (Combos Per Second - auto)
  baseCps: number; // From lasers
  /** Persist uyumu (RN Blok 338): değer 0, hesaba girmez. */
  momentumCpsBonus: number;
  totalCps: number; // = baseCps (lazerler)

  // CPT System (Combo Per Tap - manual)
  baseCpt: number; // Starts at 1, increased by lasers

  /** Persist uyumu (RN Blok 338): değer 0, okuyucu 0. */
  manualComboAccumulator: number;

  /**
   * Persist uyumu (RN Blok 338): 1.3'ten beri yazan kod 0; oyun ve yuvalar okumaz
   * (yuvalar Server'dan, `components/LFAGame/ItemSlots` › `useEquippedLFAItems`).
   */
  equippedItems: LFAItem[];

  // Lasers
  ownedLasers: Record<LaserTier, number>;

  // Idle System
  lastTickTime: number; // Last time CPS was calculated (for offline earnings)
  lastInteractionTime: number;

  // UI State
  isUpgradeModalOpen: boolean;
  floatingTexts: Array<{
    id: string;
    value: number;
    x: number;
    y: number;
    type: 'manual' | 'auto' | 'crit';
  }>;

  // Actions
  tap: (position?: { x: number; y: number }) => number; // Returns combo gained
  tick: (deltaTime: number) => void;
  purchaseLaser: (tier: LaserTier) => boolean;
  /** OVERLOAD: döngüyü sıfırlar (lazerler, combo). Para yazmaz — KARAR 73: ödül yalnız sunucuda. */
  overload: () => boolean;
  resetGame: () => void;
  setUpgradeModalOpen: (open: boolean) => void;
  removeFloatingText: (id: string) => void;

  // Idle System Actions
  calculateOfflineEarnings: () => { elapsed: number; earned: number }; // Calculate offline combo
  claimOfflineEarnings: () => number; // Claim and add offline combo, returns amount
}

// ============== CONSTANTS ==============

// Lasers - CPS lasers (1-5), CPT lasers (6-10)
export const LASER_CONFIGS: Record<LaserTier, LaserConfig> = {
  // CPS Lasers (Auto combo per second)
  1: {
    id: 1,
    name: 'Red Pointer',
    baseCost: 10,
    type: 'cps',
    value: 1,
    color: '#FF3333',
  },
  2: {
    id: 2,
    name: 'Green Scanner',
    baseCost: 100,
    type: 'cps',
    value: 5,
    color: '#33FF33',
  },
  3: {
    id: 3,
    name: 'Industrial Beam',
    baseCost: 500,
    type: 'cps',
    value: 15,
    color: '#FF9933',
  },
  4: {
    id: 4,
    name: 'Orbital Cannon',
    baseCost: 2500,
    type: 'cps',
    value: 50,
    color: '#FFFF33',
  },
  5: {
    id: 5,
    name: 'Dyson Array',
    baseCost: 10000,
    type: 'cps',
    value: 150,
    color: '#FF6633',
  },
  // CPT Lasers (Combo per tap - manual click)
  6: {
    id: 6,
    name: 'Pulse Striker',
    baseCost: 15,
    type: 'cpt',
    value: 1,
    color: '#9933FF',
  },
  7: {
    id: 7,
    name: 'Plasma Cutter',
    baseCost: 150,
    type: 'cpt',
    value: 3,
    color: '#CC33FF',
  },
  8: {
    id: 8,
    name: 'Quantum Blade',
    baseCost: 750,
    type: 'cpt',
    value: 8,
    color: '#3399FF',
  },
  9: {
    id: 9,
    name: 'Void Piercer',
    baseCost: 3500,
    type: 'cpt',
    value: 20,
    color: '#33CCFF',
  },
  10: {
    id: 10,
    name: 'Infinity Beam',
    baseCost: 15000,
    type: 'cpt',
    value: 50,
    color: '#FFFFFF',
  },
};

/**
 * @deprecated RN Blok 338: eşya rengi tek kaynak `components/Sheet/LoadoutBody` › `getItemColor`. Okuyucu 0, silme Reader.
 */
export const ITEM_COLORS: Record<string, string> = {
  MOMENTUM_LENS: '#00FFFF', // Cyan
  PRISM_REFRACTOR: '#9933FF', // Purple
  CRITICAL_OVERDRIVE: '#FF0033', // Red
  momentum_lens: '#00FFFF',
  prism_refractor: '#9933FF',
  critical_overdrive: '#FF0033',
};


/** @deprecated RN Blok 338 (KARAR 111): 1.3 Momentum Lens eşiği; Server motorunda yok. Okuyucu 0, silme Reader. */
export const MOMENTUM_THRESHOLD = 10;
/** @deprecated RN Blok 338 (KARAR 111): 1.3 Momentum Lens süresi; Server motorunda yok. Okuyucu 0, silme Reader. */
export const MOMENTUM_IDLE_TIMEOUT_MS = 60000;

// ============== HELPER FUNCTIONS ==============

const calculateLaserCost = (tier: LaserTier, owned: number): number => {
  const base = LASER_CONFIGS[tier].baseCost;
  return Math.floor(base * Math.pow(1.15, owned));
};

const calculateBaseCps = (ownedLasers: Record<LaserTier, number>): number => {
  let total = 0;
  ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as LaserTier[]).forEach(tier => {
    const config = LASER_CONFIGS[tier];
    if (config.type === 'cps') {
      total += config.value * ownedLasers[tier];
    }
  });
  return total;
};

const calculateBaseCpt = (ownedLasers: Record<LaserTier, number>): number => {
  let total = 1; // Starts at 1
  ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as LaserTier[]).forEach(tier => {
    const config = LASER_CONFIGS[tier];
    if (config.type === 'cpt') {
      total += config.value * ownedLasers[tier];
    }
  });
  return total;
};

const generateFloatingTextId = (): string => {
  return `ft_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// ============== STORE ==============

const initialState = {
  combo: 0,
  baseCps: 0,
  momentumCpsBonus: 0,
  totalCps: 0,
  baseCpt: 1,
  manualComboAccumulator: 0,
  equippedItems: [] as LFAItem[], // persist uyumu; yuvalar Server'dan
  ownedLasers: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
    10: 0,
  } as Record<LaserTier, number>,
  lastTickTime: Date.now(), // For offline earnings calculation
  lastInteractionTime: Date.now(),
  isUpgradeModalOpen: false,
  floatingTexts: [] as Array<{
    id: string;
    value: number;
    x: number;
    y: number;
    type: 'manual' | 'auto' | 'crit';
  }>,
};

// ============== SICAK YOL (Laser ekranı) ==============
//
// Ölçüm (AVD, `tools/perf/lfa-kare.sh`): ekran `requestAnimationFrame` ile her karede `tick`
// çağırır; `tick` CPS 0'ken bile her karede `lastTickTime` yazıyordu ve alan kalıcı listede →
// boşta 10 s'de 602 kare (kesintisiz 60 fps) ve saniyede ~60 JSON + AsyncStorage yazımı. Makine
// yükü yüksekken JS iş parçacığı bu yükte boğuluyor, ekran boş kalıyordu.
//   · CPS 0'ken `lastTickTime` en çok saniyede bir yazılır (çevrimdışı hesap saniye hassasiyetinde).
//   · Kalıcı yazım saniyede bire kısılır, her zaman SON durumu yazar; uygulama arka plana geçince
//     bekleyen yazım hemen boşaltılır (son saniye kaybolmaz).
export const TICK_YAZIM_ARALIGI_MS = 1000;
export const KALICI_YAZIM_ARALIGI_MS = 1000;

const kalici = {
  bekleyen: null as { anahtar: string; deger: string } | null,
  zamanlayici: null as ReturnType<typeof setTimeout> | null,
};
const lfaAnahtari = (name: string): string => {
  const uid = useAuthStore.getState().user?.uid;
  return uid ? `${name}-${uid}` : name;
};
/** Bekleyen kalıcı yazımı hemen yapar (arka plan geçişi · testler). */
export const lfaKaliciBosalt = async (): Promise<void> => {
  if (kalici.zamanlayici) clearTimeout(kalici.zamanlayici);
  kalici.zamanlayici = null;
  const b = kalici.bekleyen;
  kalici.bekleyen = null;
  if (b) await AsyncStorage.setItem(b.anahtar, b.deger);
};
const kisilmisYaz = (name: string, value: string): void => {
  kalici.bekleyen = { anahtar: lfaAnahtari(name), deger: value };
  if (kalici.zamanlayici) return;
  kalici.zamanlayici = setTimeout(() => { void lfaKaliciBosalt(); }, KALICI_YAZIM_ARALIGI_MS);
};
AppState.addEventListener?.('change', durum => {
  if (durum !== 'active') void lfaKaliciBosalt();
});

export const useLFAGameStore = create<LFAGameState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Main tap action (manual click)
      tap: position => {
        const state = get();
        const now = Date.now();

        // Dokunuş = CPT (lazerler). Eşya etkisi istemcide hesaplanmaz: 1.3'ün Prism ×1,5,
        // Critical zarı ve Momentum dalları Server motorunda yok (KARAR 111 · RN Blok 338).
        const comboGain = state.baseCpt;

        // Generate floating text for manual tap
        const floatingText = position
          ? {
              id: generateFloatingTextId(),
              value: comboGain,
              x: position.x,
              y: position.y,
              type: 'manual' as const,
            }
          : null;

        const newFloatingTexts = floatingText
          ? [...state.floatingTexts.slice(-9), floatingText]
          : state.floatingTexts;

        set({
          combo: state.combo + comboGain,
          floatingTexts: newFloatingTexts,
          lastTickTime: now,
        });

        return comboGain;
      },

      // Auto tick (CPS)
      tick: deltaTime => {
        const state = get();
        const now = Date.now();

        // CPS yokken: lastTickTime en çok saniyede bir (her karede yazmak ekranı boşta 60 fps
        // çizdiriyor ve her karede kalıcı yazım tetikliyordu — yukarıdaki SICAK YOL notu).
        if (state.totalCps <= 0) {
          if (now - state.lastTickTime >= TICK_YAZIM_ARALIGI_MS) set({ lastTickTime: now });
          return;
        }

        const comboFromCps = state.totalCps * deltaTime;

        if (comboFromCps > 0) {
          set({
            combo: state.combo + comboFromCps,
            lastTickTime: now,
          });
        } else {
          set({ lastTickTime: now });
        }
      },

      purchaseLaser: tier => {
        const state = get();
        const owned = state.ownedLasers[tier];
        const cost = calculateLaserCost(tier, owned);

        if (state.combo < cost) {
          return false;
        }

        const newOwnedLasers = {
          ...state.ownedLasers,
          [tier]: owned + 1,
        };

        const newBaseCps = calculateBaseCps(newOwnedLasers);
        const newBaseCpt = calculateBaseCpt(newOwnedLasers);
        set({
          combo: state.combo - cost,
          ownedLasers: newOwnedLasers,
          baseCps: newBaseCps,
          baseCpt: newBaseCpt,
          totalCps: newBaseCps,
        });

        return true;
      },

      // CH 1.3'ün `calculateOverloadValue` formülü ((combo + yatırım × 0,5) ÷ 1000 $)
      // SİLİNDİ: sunucu bu comboyu hiç görmez, sanal $ yalnız sunucunun LFA
      // Ultimate ödemesidir (KARAR 73, DENETİM-LFA §5 m.4). Lazer oyunu yerel
      // bir idle döngüsüdür; OVERLOAD onu baştan başlatır.
      overload: () => {
        const state = get();
        if (state.combo <= 0) return false;
        set({
          ...initialState,
          lastInteractionTime: Date.now(),
          lastTickTime: Date.now(),
        } as any);
        return true;
      },

      // Idle System - Calculate offline earnings without claiming
      calculateOfflineEarnings: () => {
        const state = get();
        const now = Date.now();
        const elapsedMs = now - state.lastTickTime;

        // Cap at 8 hours (28800000 ms)
        const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;
        const cappedElapsedMs = Math.min(elapsedMs, MAX_OFFLINE_MS);
        const elapsedSeconds = cappedElapsedMs / 1000;

        // No CPS = no offline earnings
        if (state.baseCps <= 0) {
          return { elapsed: elapsedSeconds, earned: 0 };
        }

        // Çevrimdışı = CPS lazerleri × süre (RN Blok 338: eşya çarpanı istemcide yok).
        const earned = Math.floor(state.baseCps * elapsedSeconds);

        return { elapsed: elapsedSeconds, earned };
      },

      // Idle System - Claim offline earnings and add to combo
      claimOfflineEarnings: () => {
        const state = get();
        const { earned } = state.calculateOfflineEarnings();

        if (earned > 0) {
          set({
            combo: state.combo + earned,
            lastTickTime: Date.now(),
            momentumCpsBonus: 0, // persist uyumu (değer 0)
            manualComboAccumulator: 0,
            totalCps: state.baseCps,
          });
        } else {
          set({ lastTickTime: Date.now() });
        }

        return earned;
      },

      resetGame: () => {
        set({
          ...initialState,
          lastInteractionTime: Date.now(),
          lastTickTime: Date.now(),
        } as any);
      },

      setUpgradeModalOpen: open => set({ isUpgradeModalOpen: open }),

      removeFloatingText: id => {
        set(state => ({
          floatingTexts: state.floatingTexts.filter(ft => ft.id !== id),
        }));
      },
    }),
    {
      name: 'lfa-game-storage-v3',
      storage: createJSONStorage(() => ({
        getItem: async name => {
          const uid = useAuthStore.getState().user?.uid;
          const key = uid ? `${name}-${uid}` : name;
          return await AsyncStorage.getItem(key);
        },
        // Kısılmış: saniyede en çok bir yazım, her zaman son durum (SICAK YOL notu).
        setItem: (name, value) => {
          kisilmisYaz(name, value);
        },
        removeItem: async name => {
          const uid = useAuthStore.getState().user?.uid;
          const key = uid ? `${name}-${uid}` : name;
          await AsyncStorage.removeItem(key);
        },
      })),
      partialize: state => ({
        combo: state.combo,
        baseCps: state.baseCps,
        baseCpt: state.baseCpt,
        momentumCpsBonus: state.momentumCpsBonus,
        manualComboAccumulator: state.manualComboAccumulator,
        ownedLasers: state.ownedLasers,
        equippedItems: state.equippedItems,
        lastTickTime: state.lastTickTime,
      }),
      // After hydration, recalculate totalCps AND claim offline earnings
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('LFA hydrate error:', error);
          return;
        }
        if (state) {
          const now = Date.now();

          // Recalculate totalCps from baseCps after hydration (lazerler; eşya bonusu yok)
          const newTotalCps = state.baseCps;

          // Calculate offline earnings
          let offlineCombo = 0;
          if (state.baseCps > 0 && state.lastTickTime > 0) {
            const elapsedMs = now - state.lastTickTime;
            // Cap at 8 hours
            const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;
            const cappedElapsedMs = Math.min(elapsedMs, MAX_OFFLINE_MS);
            const elapsedSeconds = cappedElapsedMs / 1000;

            // Calculate combo earned while offline (CPS lasers × time)
            offlineCombo = Math.floor(state.baseCps * elapsedSeconds);

            console.log(
              `LFA Offline: elapsed=${elapsedSeconds}s, baseCps=${state.baseCps}, earned=${offlineCombo}`,
            );
          }

          // Update state with new totalCps and add offline combo
          useLFAGameStore.setState({
            totalCps: newTotalCps,
            combo: state.combo + offlineCombo,
            lastTickTime: now,
            momentumCpsBonus: 0, // persist uyumu (eski kayıttaki değer sıfırlanır)
            manualComboAccumulator: 0,
          });
        }
      },
    },
  ),
);

// ============== SELECTORS ==============

export const selectTotalLasersOwned = (state: LFAGameState): number => {
  return Object.values(state.ownedLasers).reduce(
    (sum, count) => sum + count,
    0,
  );
};

export const selectLaserCost =
  (tier: LaserTier) =>
  (state: LFAGameState): number => {
    return calculateLaserCost(tier, state.ownedLasers[tier]);
  };

export const selectCanAffordLaser =
  (tier: LaserTier) =>
  (state: LFAGameState): boolean => {
    return state.combo >= calculateLaserCost(tier, state.ownedLasers[tier]);
  };


