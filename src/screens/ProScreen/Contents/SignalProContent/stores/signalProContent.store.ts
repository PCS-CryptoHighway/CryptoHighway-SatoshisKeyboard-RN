import { create } from 'zustand';

type SignalProContentStore = {
  touched: boolean;
  touch: () => void;
};

export const useSignalProContentStore = create<SignalProContentStore>(set => ({
  touched: false,
  touch: () => set({ touched: true }),
}));
