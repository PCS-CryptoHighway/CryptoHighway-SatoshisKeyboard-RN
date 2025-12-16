import { create } from 'zustand';
import { ILFAGameItem } from '../../services/inventory/inventory.types';

// LFA görünürlük modları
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

export const useLFAStore = create<LFAState>((set, get) => ({
  combo: 0,
  cps: 0,
  items: [],
  lastInteractionTime: Date.now(),
  maxIdleTime: 100 * 1000,
  isOnegetsuActive: false,
  accumulator: 0,

  setItems: items => set({ items }),

  resetGame: () => {
    set({
      combo: 0,
      cps: 0,
      accumulator: 0,
      lastInteractionTime: Date.now(),
    });
  },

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

    setTimeout(() => {
      set({ isOnegetsuActive: false });
    }, 1000);
  },

  click: () => {
    const state = get();
    const now = Date.now();

    if (now - state.lastInteractionTime > state.maxIdleTime) {
      state.resetGame();
    }

    let newCombo = state.combo + 1;
    let newCps = state.cps;

    state.items.forEach(item => {
      const triggers = item.metadata.triggers || [];
      triggers.forEach(trigger => {
        if (trigger.conditionType === 'MODULO_CLICK') {
          if (newCombo % trigger.conditionValue === 0) {
            trigger.effects.forEach(effect => {
              if (effect.type === 'INCREASE_CPS') {
                newCps += effect.value || 0;
              }
            });
          }
        }
      });
    });

    set({
      combo: newCombo,
      cps: newCps,
      lastInteractionTime: now,
    });
  },

  tick: (amountToAdd: number = 0) => {
    const state = get();
    const now = Date.now();

    if (now - state.lastInteractionTime > state.maxIdleTime) {
      if (state.combo > 0) state.resetGame();
      return;
    }

    if (amountToAdd > 0) {
      const totalAccumulated = state.accumulator + amountToAdd;
      const integerPart = Math.floor(totalAccumulated);
      const remainder = totalAccumulated - integerPart;

      if (integerPart > 0) {
        set({
          combo: state.combo + integerPart,
          accumulator: remainder,
        });
      } else {
        set({ accumulator: remainder });
      }
    }
  },

  position: 'bottom-center',
  setPosition: position => set({ position }),

  visibility: 'everywhere',
  setVisibility: visibility => set({ visibility }),
}));
