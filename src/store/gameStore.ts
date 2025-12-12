// src/store/gameStore.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SelectedGame =
  | 'Game'
  | 'Market'
  | 'MineRift'
  | 'MergeFall'
  | 'PVPArena'
  | 'LFA';

type GameState = {
  selectedGame: SelectedGame;
  setSelectedGame: (game: SelectedGame) => void;
};

export const useGameStore = create<GameState>()(
  persist(
    set => ({
      selectedGame: 'Game',
      setSelectedGame: game => set({ selectedGame: game }),
    }),
    {
      name: 'game-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
