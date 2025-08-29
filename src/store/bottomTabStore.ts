// src/store/bottomBar.store.ts
import { create } from 'zustand';

export type BottomBarMode = 'silkroad' | 'cryptohighway';

type BottomBarState = {
  mode: BottomBarMode;
  setMode: (mode: BottomBarMode) => void;
  toggleMode: () => void;
};

export const useBottomBarStore = create<BottomBarState>((set, get) => ({
  mode: 'silkroad',
  setMode: mode => set({ mode }),
  toggleMode: () =>
    set({
      mode: get().mode === 'silkroad' ? 'cryptohighway' : 'silkroad',
    }),
}));
