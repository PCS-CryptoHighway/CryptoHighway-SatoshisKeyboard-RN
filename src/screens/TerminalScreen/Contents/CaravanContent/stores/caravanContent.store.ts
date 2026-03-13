import { create } from 'zustand';

type CaravanContentStore = {
  visited: boolean;
  markVisited: () => void;
};

export const useCaravanContentStore = create<CaravanContentStore>(set => ({
  visited: false,
  markVisited: () => set({ visited: true }),
}));
