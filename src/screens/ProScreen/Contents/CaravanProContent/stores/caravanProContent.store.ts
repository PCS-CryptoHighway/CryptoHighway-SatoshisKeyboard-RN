import { create } from 'zustand';

type CaravanProContentStore = {
  touched: boolean;
  touch: () => void;
};

export const useCaravanProContentStore = create<CaravanProContentStore>(set => ({
  touched: false,
  touch: () => set({ touched: true }),
}));
