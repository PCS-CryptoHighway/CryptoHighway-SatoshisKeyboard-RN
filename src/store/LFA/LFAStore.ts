import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ILFAGameItem } from '../../services/inventory/inventory.types';
import { useAuthStore } from '../../store/authStore';

export type LFAVisibility = 'everywhere' | 'signalOnly' | 'hidden';
export type LFAPosition =
  | 'bottom-center'
  | 'top-center'
  | 'left-center'
  | 'right-center';

interface LFAState {
  combo: number;
  cps: number;
  items: ILFAGameItem[];
  lastInteractionTime: number;
  maxIdleTime: number;
  isOnegetsuActive: boolean;
  accumulator: number;
  setItems: (items: ILFAGameItem[]) => void;
  click: () => void;
  tick: (amountToAdd: number) => void;
  resetGame: () => void;
  claim: () => void;
  position: LFAPosition;
  setPosition: (position: LFAPosition) => void;
  visibility: LFAVisibility;
  setVisibility: (visibility: LFAVisibility) => void;
}

export const useLFAStore = create<LFAState>()(
  persist(
    (set, get) => ({
      combo: 0,
      cps: 0,
      items: [],
      lastInteractionTime: Date.now(),
      maxIdleTime: 100 * 1000,
      isOnegetsuActive: false,
      accumulator: 0,

      setItems: items => set({ items }),
      resetGame: () =>
        set({
          combo: 0,
          cps: 0,
          accumulator: 0,
          lastInteractionTime: Date.now(),
        }),
      claim: () => {
        const state = get();
        if (state.combo === 0) return;
        set({
          combo: 0,
          cps: 0,
          accumulator: 0,
          lastInteractionTime: Date.now(),
          isOnegetsuActive: true,
        });
        setTimeout(() => set({ isOnegetsuActive: false }), 1000);
      },
      click: () => {
        const state = get();
        const now = Date.now();
        if (now - state.lastInteractionTime > state.maxIdleTime)
          state.resetGame();
        let newCombo = state.combo + 1;
        let newCps = state.cps;
        state.items.forEach(item => {
          (item.metadata.triggers || []).forEach(trigger => {
            if (
              trigger.conditionType === 'MODULO_CLICK' &&
              newCombo % trigger.conditionValue === 0
            ) {
              trigger.effects.forEach(effect => {
                if (effect.type === 'INCREASE_CPS') newCps += effect.value || 0;
              });
            }
          });
        });
        set({ combo: newCombo, cps: newCps, lastInteractionTime: now });
      },
      tick: (amountToAdd = 0) => {
        const state = get();
        if (Date.now() - state.lastInteractionTime > state.maxIdleTime) {
          if (state.combo > 0) state.resetGame();
          return;
        }
        if (amountToAdd > 0) {
          const total = state.accumulator + amountToAdd;
          const integerPart = Math.floor(total);
          set({
            combo: state.combo + integerPart,
            accumulator: total - integerPart,
          });
        }
      },
      position: 'bottom-center',
      setPosition: position => set({ position }),
      visibility: 'everywhere',
      setVisibility: visibility => set({ visibility }),
    }),
    {
      name: 'lfa-settings-storage',
      storage: createJSONStorage(() => ({
        getItem: async name => {
          const uid = useAuthStore.getState().user?.uid;
          const key = uid ? `${name}-${uid}` : name;
          const value = await AsyncStorage.getItem(key);
          return value;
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
        visibility: state.visibility,
        position: state.position,
      }),
    },
  ),
);
