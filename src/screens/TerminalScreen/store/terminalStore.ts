import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  ITradePair,
  MarketOrderSide,
} from '../../../services/marketplace/marketplace.types';

export type TerminalModule = 'caravan' | 'signal' | 'item' | 'crypto';
export type OrderMode = 'market' | 'limit';
export type FilterType = 'merchants' | 'time' | 'camel';
export type AppViewMode = 'game' | 'web';

export type LimitExpiryPreset =
  | 'never'
  | '10m'
  | '1h'
  | '1d'
  | '3d'
  | '7d'
  | 'custom';

const EXPIRY_MS_MAP: Record<
  Exclude<LimitExpiryPreset, 'never' | 'custom'>,
  number
> = {
  '10m': 10 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
  '3d': 3 * 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
};

const FILTER_TO_ORDER_MODE: Record<FilterType, OrderMode> = {
  merchants: 'market',
  time: 'limit',
  camel: 'market',
};

const ORDER_MODE_TO_FILTER: Record<OrderMode, FilterType> = {
  market: 'merchants',
  limit: 'time',
};

export const formatQuantity = (value: number): string => {
  if (value === 0) return '0';
  return value.toLocaleString('en-US');
};

interface TerminalState {
  // Global View Mode
  appViewMode: AppViewMode;
  setAppViewMode: (mode: AppViewMode) => void;

  // Shared module state for TerminalScreen and ProScreen.
  activeModule: TerminalModule;
  setActiveModule: (module: TerminalModule) => void;

  // Order mode in Merchant content.
  orderMode: OrderMode;
  setOrderMode: (mode: OrderMode) => void;
  toggleOrderMode: () => void;

  // Legacy compatibility for old components.
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;

  quantity: number;
  maxQuantity: number;
  appendDigit: (digit: string) => void;
  removeDigit: () => void;
  clear: () => void;
  setMax: () => void;
  applyPercentage: (percent: number) => void;
  setMaxQuantity: (max: number) => void;

  selectedPair: ITradePair | null;
  tradeMode: MarketOrderSide;
  limitPrice: number;
  limitExpiryPreset: LimitExpiryPreset;
  customExpiryDays: number;
  customExpiryHours: number;
  customExpiryMinutes: number;
  setSelectedPair: (pair: ITradePair | null) => void;
  toggleTradeMode: () => void;
  setLimitPrice: (price: number) => void;
  setLimitExpiryPreset: (preset: LimitExpiryPreset) => void;
  setCustomExpiryDays: (days: number) => void;
  setCustomExpiryHours: (hours: number) => void;
  setCustomExpiryMinutes: (minutes: number) => void;
  buildLimitExpiryPayload: () => string | 'never' | null;

  // Scroll-to-top event trigger (incremented on tab re-tap)
  scrollToTopTrigger: number;
  triggerScrollToTop: () => void;
}

export const useTerminalStore = create<TerminalState>()(
  persist(
    (set, get) => ({
      appViewMode: 'game',
      setAppViewMode: mode => set({ appViewMode: mode }),

      activeModule: 'caravan',
      setActiveModule: module => set({ activeModule: module }),

      orderMode: 'market',
      setOrderMode: mode =>
        set({
          orderMode: mode,
          activeFilter: ORDER_MODE_TO_FILTER[mode],
        }),
      toggleOrderMode: () =>
        set(state => {
          const nextMode = state.orderMode === 'market' ? 'limit' : 'market';
          return {
            orderMode: nextMode,
            activeFilter: ORDER_MODE_TO_FILTER[nextMode],
          };
        }),

      activeFilter: 'merchants',
      setActiveFilter: filter => {
        const state = get();
        let newLimitPrice = state.limitPrice;
        const newOrderMode = FILTER_TO_ORDER_MODE[filter];

        if (
          newOrderMode === 'limit' &&
          newLimitPrice === 0 &&
          state.selectedPair?.lastPrice
        ) {
          newLimitPrice = parseFloat(state.selectedPair.lastPrice);
        }

        set({
          activeFilter: filter,
          orderMode: newOrderMode,
          limitPrice: newLimitPrice,
        });
      },

      selectedPair: null,
      tradeMode: 'BUY',
      limitPrice: 0,
      limitExpiryPreset: 'never',
      customExpiryDays: 0,
      customExpiryHours: 0,
      customExpiryMinutes: 0,
      setSelectedPair: pair =>
        set({
          selectedPair: pair,
          quantity: 0,
          maxQuantity: 0,
          limitPrice: pair?.lastPrice ? parseFloat(pair.lastPrice) : 0,
          limitExpiryPreset: 'never',
          customExpiryDays: 0,
          customExpiryHours: 0,
          customExpiryMinutes: 0,
        }),
      toggleTradeMode: () =>
        set(state => ({
          tradeMode: state.tradeMode === 'BUY' ? 'SELL' : 'BUY',
          quantity: 0,
        })),

      setLimitPrice: (price: number) => set({ limitPrice: price }),
      setLimitExpiryPreset: preset => set({ limitExpiryPreset: preset }),
      setCustomExpiryDays: days => set({ customExpiryDays: days }),
      setCustomExpiryHours: hours => set({ customExpiryHours: hours }),
      setCustomExpiryMinutes: minutes => set({ customExpiryMinutes: minutes }),
      buildLimitExpiryPayload: () => {
        const {
          limitExpiryPreset,
          customExpiryDays,
          customExpiryHours,
          customExpiryMinutes,
        } = get();
        if (limitExpiryPreset === 'never') return 'never';
        if (limitExpiryPreset === 'custom') {
          const totalMs =
            customExpiryDays * 24 * 60 * 60 * 1000 +
            customExpiryHours * 60 * 60 * 1000 +
            customExpiryMinutes * 60 * 1000;
          if (totalMs === 0) return 'never';
          return new Date(Date.now() + totalMs).toISOString();
        }

        const expiryMs = EXPIRY_MS_MAP[limitExpiryPreset];
        if (!expiryMs) return null;
        return new Date(Date.now() + expiryMs).toISOString();
      },

      quantity: 0,
      maxQuantity: 0,

      setMaxQuantity: (max: number) => {
        const current = get().quantity;
        if (current > max) {
          set({ maxQuantity: max, quantity: max });
        } else {
          set({ maxQuantity: max });
        }
      },

      appendDigit: (digit: string) => {
        const { quantity, maxQuantity } = get();
        if (!/^[0-9]$/.test(digit)) return;
        if (maxQuantity === 0) return;

        const newValue = quantity * 10 + parseInt(digit, 10);
        if (newValue > maxQuantity) {
          set({ quantity: maxQuantity });
        } else {
          set({ quantity: newValue });
        }
      },

      removeDigit: () => {
        const current = get().quantity;
        const newValue = Math.floor(current / 10);
        set({ quantity: newValue });
      },

      clear: () => set({ quantity: 0 }),
      setMax: () => set({ quantity: get().maxQuantity }),
      applyPercentage: (percent: number) => {
        const maxQuantity = get().maxQuantity;
        const value = Math.floor((maxQuantity * percent) / 100);
        set({ quantity: value });
      },

      scrollToTopTrigger: 0,
      triggerScrollToTop: () =>
        set(s => ({ scrollToTopTrigger: s.scrollToTopTrigger + 1 })),
    }),
    {
      name: 'terminal-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        selectedPair: state.selectedPair,
        tradeMode: state.tradeMode,
        orderMode: state.orderMode,
        activeFilter: state.activeFilter,
      }),
    },
  ),
);
