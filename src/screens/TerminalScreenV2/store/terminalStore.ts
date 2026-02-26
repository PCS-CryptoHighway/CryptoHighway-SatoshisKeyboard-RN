import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  ITradePair,
  MarketOrderSide,
} from '../../../services/marketplace/marketplace.types';

export type FilterType = 'merchants' | 'time' | 'camel';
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

// Integer quantity için binlik ayırıcılı format
export const formatQuantity = (value: number): string => {
  if (value === 0) return '0';
  return value.toLocaleString('en-US');
};

interface TerminalState {
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;

  // Quantity input (integer - adet)
  quantity: number;
  maxQuantity: number; // Snapshot'tan gelen max available

  // Quantity actions
  appendDigit: (digit: string) => void;
  removeDigit: () => void;
  clear: () => void;
  setMax: () => void;
  applyPercentage: (percent: number) => void;
  setMaxQuantity: (max: number) => void;

  // Marketplace state (persist edilecek)
  selectedPair: ITradePair | null;
  tradeMode: MarketOrderSide; // 'BUY' | 'SELL'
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
}

export const useTerminalStore = create<TerminalState>()(
  persist(
    (set, get) => ({
      activeFilter: 'merchants',
      setActiveFilter: filter => {
        const state = get();
        let newLimitPrice = state.limitPrice;
        // If switching to 'time' (Limit) mode and limitPrice is 0, init with lastPrice
        if (
          filter === 'time' &&
          newLimitPrice === 0 &&
          state.selectedPair?.lastPrice
        ) {
          newLimitPrice = parseFloat(state.selectedPair.lastPrice);
        }
        set({ activeFilter: filter, limitPrice: newLimitPrice });
      },

      // Marketplace state (persist edilir)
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

      // Quantity state (persist edilmez)
      quantity: 0,
      maxQuantity: 0,

      setMaxQuantity: (max: number) => {
        const current = get().quantity;
        // Mevcut quantity max'ı aşıyorsa düzelt
        if (current > max) {
          set({ maxQuantity: max, quantity: max });
        } else {
          set({ maxQuantity: max });
        }
      },

      appendDigit: (digit: string) => {
        const { quantity, maxQuantity } = get();

        // Sadece rakam kabul et
        if (!/^[0-9]$/.test(digit)) return;

        // Max 0 ise giriş yapılamaz
        if (maxQuantity === 0) return;

        // Yeni değeri hesapla
        const newValue = quantity * 10 + parseInt(digit, 10);

        // Max'ı aşıyorsa max'a sabitle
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

      clear: () => {
        set({ quantity: 0 });
      },

      setMax: () => {
        const maxQuantity = get().maxQuantity;
        set({ quantity: maxQuantity });
      },

      applyPercentage: (percent: number) => {
        const maxQuantity = get().maxQuantity;
        const value = Math.floor((maxQuantity * percent) / 100);
        set({ quantity: value });
      },
    }),
    {
      name: 'terminal-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Sadece selectedPair ve tradeMode persist edilsin
      partialize: state => ({
        selectedPair: state.selectedPair,
        tradeMode: state.tradeMode,
      }),
    },
  ),
);
