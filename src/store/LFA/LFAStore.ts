/**
 * LFA (Laser Focus Again) Game Store - New Combo System
 *
 * Two types of combo damage:
 * - CPS (Combos Per Second): Auto-generated from lasers
 * - CPT (Combo Per Tap): Manual click damage, starts at 1
 *
 * Momentum Lens: Every 10 manual combo dealt → +1 CPS bonus
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../authStore';

// ============== TYPES ==============

export type LaserTier = 1 | 2 | 3 | 4 | 5;
export type LaserType = 'cps' | 'cpt'; // CPS boosting or CPT boosting

export interface LaserConfig {
  id: LaserTier;
  name: string;
  baseCost: number;
  type: LaserType;
  value: number; // CPS or CPT boost amount
  color: string;
}

export type ItemType =
  | 'momentum_lens'
  | 'prism_refractor'
  | 'critical_overdrive';

export interface LFAItem {
  id: string;
  type: ItemType;
  name: string;
  description: string;
  isActive: boolean;
  color: string; // Item's unique color for UI
}

export interface LFAGameState {
  // Core Stats
  combo: number;

  // CPS System (Combos Per Second - auto)
  baseCps: number; // From lasers
  momentumCpsBonus: number; // From Momentum Lens
  totalCps: number; // baseCps + momentumCpsBonus

  // CPT System (Combo Per Tap - manual)
  baseCpt: number; // Starts at 1, increased by lasers

  // Momentum Lens Tracking
  manualComboAccumulator: number; // Tracks manual combo for Momentum calculation

  // Items
  equippedItems: LFAItem[];

  // Lasers
  ownedLasers: Record<LaserTier, number>;

  // Economy
  totalUsdEarned: number;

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
  overload: () => number;
  resetGame: () => void;
  setUpgradeModalOpen: (open: boolean) => void;
  removeFloatingText: (id: string) => void;
  calculateOverloadValue: () => number;

  // Legacy compatibility
  cps: number;
  visibility: 'everywhere' | 'signalOnly' | 'hidden';
  setVisibility: (visibility: 'everywhere' | 'signalOnly' | 'hidden') => void;
  position: 'bottom-center' | 'top-center' | 'left-center' | 'right-center';
  setPosition: (
    position: 'bottom-center' | 'top-center' | 'left-center' | 'right-center',
  ) => void;
  items: LFAItem[];
  setItems: (items: any[]) => void;
  claim: () => void;
  isOnegetsuActive: boolean;
  maxIdleTime: number;
  accumulator: number;
  click: (position?: { x: number; y: number }) => number;
  lastInteractionTime: number;
}

// ============== CONSTANTS ==============

// Lasers - some boost CPS, some boost CPT
export const LASER_CONFIGS: Record<LaserTier, LaserConfig> = {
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
    name: 'Industrial Beam',
    baseCost: 100,
    type: 'cps',
    value: 5,
    color: '#FF9933',
  },
  3: {
    id: 3,
    name: 'Plasma Cutter',
    baseCost: 500,
    type: 'cpt',
    value: 1,
    color: '#9933FF',
  },
  4: {
    id: 4,
    name: 'Orbital Cannon',
    baseCost: 2500,
    type: 'cps',
    value: 25,
    color: '#3399FF',
  },
  5: {
    id: 5,
    name: 'Dyson Beam',
    baseCost: 10000,
    type: 'cpt',
    value: 5,
    color: '#FFFFFF',
  },
};

// Item colors for UI
export const ITEM_COLORS = {
  momentum_lens: '#00FFFF', // Cyan
  prism_refractor: '#9933FF', // Purple
  critical_overdrive: '#FF0033', // Red
};

export const DEFAULT_ITEMS: LFAItem[] = [
  {
    id: 'momentum_lens',
    type: 'momentum_lens',
    name: 'Momentum Lens',
    description: 'Every 10 manual combo → +1 CPS bonus',
    isActive: true,
    color: ITEM_COLORS.momentum_lens,
  },
  {
    id: 'prism_refractor',
    type: 'prism_refractor',
    name: 'Prism Refractor',
    description: 'Boosts laser efficiency by x1.5.',
    isActive: false,
    color: ITEM_COLORS.prism_refractor,
  },
  {
    id: 'critical_overdrive',
    type: 'critical_overdrive',
    name: 'Critical Overdrive',
    description: '5% chance for x10 critical hit.',
    isActive: false,
    color: ITEM_COLORS.critical_overdrive,
  },
];

const MOMENTUM_THRESHOLD = 10; // Every 10 manual combo = +1 CPS
export const MOMENTUM_IDLE_TIMEOUT_MS = 60000; // 60 seconds - momentum resets if idle
const DIFFICULTY_MULTIPLIER = 1000;

// ============== HELPER FUNCTIONS ==============

const calculateLaserCost = (tier: LaserTier, owned: number): number => {
  const base = LASER_CONFIGS[tier].baseCost;
  return Math.floor(base * Math.pow(1.15, owned));
};

const calculateBaseCps = (ownedLasers: Record<LaserTier, number>): number => {
  let total = 0;
  ([1, 2, 3, 4, 5] as LaserTier[]).forEach(tier => {
    const config = LASER_CONFIGS[tier];
    if (config.type === 'cps') {
      total += config.value * ownedLasers[tier];
    }
  });
  return total;
};

const calculateBaseCpt = (ownedLasers: Record<LaserTier, number>): number => {
  let total = 1; // Starts at 1
  ([1, 2, 3, 4, 5] as LaserTier[]).forEach(tier => {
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
  equippedItems: DEFAULT_ITEMS,
  ownedLasers: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<LaserTier, number>,
  totalUsdEarned: 0,
  isUpgradeModalOpen: false,
  floatingTexts: [] as Array<{
    id: string;
    value: number;
    x: number;
    y: number;
    type: 'manual' | 'auto';
  }>,
  // Legacy
  cps: 0,
  visibility: 'signalOnly' as const,
  position: 'bottom-center' as const,
  items: DEFAULT_ITEMS,
  isOnegetsuActive: false,
  maxIdleTime: 100 * 1000,
  accumulator: 0,
  lastInteractionTime: Date.now(),
};

export const useLFAGameStore = create<LFAGameState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Legacy compatibility
      setVisibility: visibility => set({ visibility }),
      setPosition: position => set({ position }),
      setItems: items => set({ items, equippedItems: items }),
      claim: () => {
        const state = get();
        if (state.combo === 0) return;
        set({
          ...initialState,
          isOnegetsuActive: true,
          lastInteractionTime: Date.now(),
        });
        setTimeout(() => set({ isOnegetsuActive: false }), 1000);
      },
      click: position => get().tap(position), // Alias

      // Main tap action (manual click)
      tap: position => {
        const state = get();
        const now = Date.now();

        // Check if Prism Refractor is active (x1.5 laser efficiency)
        const hasPrismRefractor = state.equippedItems.some(
          item => item.type === 'prism_refractor' && item.isActive,
        );
        const prismMultiplier = hasPrismRefractor ? 1.5 : 1;

        // Check if Critical Overdrive is active (5% chance for x10 crit)
        const hasCriticalOverdrive = state.equippedItems.some(
          item => item.type === 'critical_overdrive' && item.isActive,
        );
        const isCriticalHit = hasCriticalOverdrive && Math.random() < 0.05;
        const critMultiplier = isCriticalHit ? 10 : 1;

        // Calculate manual combo dealt with all multipliers
        const baseCombo = state.baseCpt * prismMultiplier;
        const comboGain = Math.floor(baseCombo * critMultiplier);

        // Update manual accumulator for Momentum Lens
        let newManualAccumulator = state.manualComboAccumulator + comboGain;
        let newMomentumBonus = state.momentumCpsBonus;

        // Check if Momentum Lens is active
        const hasMomentumLens = state.equippedItems.some(
          item => item.type === 'momentum_lens' && item.isActive,
        );

        if (hasMomentumLens) {
          // Every MOMENTUM_THRESHOLD manual combo = +1 CPS bonus
          const bonusGained = Math.floor(
            newManualAccumulator / MOMENTUM_THRESHOLD,
          );
          if (bonusGained > 0) {
            newMomentumBonus += bonusGained;
            newManualAccumulator = newManualAccumulator % MOMENTUM_THRESHOLD;
          }
        }

        const newTotalCps = state.baseCps + newMomentumBonus;

        // Generate floating text for manual tap
        const floatingText = position
          ? {
              id: generateFloatingTextId(),
              value: comboGain,
              x: position.x,
              y: position.y,
              type: isCriticalHit ? ('crit' as const) : ('manual' as const),
            }
          : null;

        const newFloatingTexts = floatingText
          ? [...state.floatingTexts.slice(-9), floatingText]
          : state.floatingTexts;

        set({
          combo: state.combo + comboGain,
          manualComboAccumulator: newManualAccumulator,
          momentumCpsBonus: newMomentumBonus,
          totalCps: newTotalCps,
          cps: newTotalCps, // Legacy
          floatingTexts: newFloatingTexts,
          lastInteractionTime: now,
        });

        return comboGain;
      },

      // Auto tick (CPS)
      tick: deltaTime => {
        const state = get();
        const now = Date.now();

        // Check for momentum idle timeout (60s)
        const timeSinceLastTap = now - state.lastInteractionTime;
        if (
          timeSinceLastTap > MOMENTUM_IDLE_TIMEOUT_MS &&
          state.momentumCpsBonus > 0
        ) {
          // Reset momentum bonus
          set({
            momentumCpsBonus: 0,
            manualComboAccumulator: 0,
            totalCps: state.baseCps,
            cps: state.baseCps,
          });
          return;
        }

        if (state.totalCps <= 0) return;

        // Check if Prism Refractor is active (x1.5 laser efficiency for CPS too)
        const hasPrismRefractor = state.equippedItems.some(
          item => item.type === 'prism_refractor' && item.isActive,
        );
        const prismMultiplier = hasPrismRefractor ? 1.5 : 1;

        const comboFromCps = state.totalCps * deltaTime * prismMultiplier;

        if (comboFromCps > 0) {
          set({
            combo: state.combo + comboFromCps,
          });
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
        const newTotalCps = newBaseCps + state.momentumCpsBonus;

        set({
          combo: state.combo - cost,
          ownedLasers: newOwnedLasers,
          baseCps: newBaseCps,
          baseCpt: newBaseCpt,
          totalCps: newTotalCps,
          cps: newTotalCps, // Legacy
        });

        return true;
      },

      calculateOverloadValue: () => {
        const state = get();
        let laserInvestment = 0;
        ([1, 2, 3, 4, 5] as LaserTier[]).forEach(tier => {
          const count = state.ownedLasers[tier];
          for (let i = 0; i < count; i++) {
            laserInvestment += calculateLaserCost(tier, i);
          }
        });
        const amortization = laserInvestment * 0.5;
        const usdValue = (state.combo + amortization) / DIFFICULTY_MULTIPLIER;
        return Math.floor(usdValue * 100) / 100;
      },

      overload: () => {
        const state = get();
        const usdEarned = state.calculateOverloadValue();
        if (usdEarned <= 0) return 0;
        set({
          ...initialState,
          totalUsdEarned: state.totalUsdEarned + usdEarned,
          lastInteractionTime: Date.now(),
        });
        return usdEarned;
      },

      resetGame: () => {
        set({ ...initialState, lastInteractionTime: Date.now() });
      },

      setUpgradeModalOpen: open => set({ isUpgradeModalOpen: open }),

      removeFloatingText: id => {
        set(state => ({
          floatingTexts: state.floatingTexts.filter(ft => ft.id !== id),
        }));
      },
    }),
    {
      name: 'lfa-game-storage-v2',
      storage: createJSONStorage(() => ({
        getItem: async name => {
          const uid = useAuthStore.getState().user?.uid;
          const key = uid ? `${name}-${uid}` : name;
          return await AsyncStorage.getItem(key);
        },
        setItem: async (name, value) => {
          const uid = useAuthStore.getState().user?.uid;
          const key = uid ? `${name}-${uid}` : name;
          await AsyncStorage.setItem(key, value);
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
        totalUsdEarned: state.totalUsdEarned,
        equippedItems: state.equippedItems,
      }),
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

// Legacy alias
export const useLFAStore = useLFAGameStore;
