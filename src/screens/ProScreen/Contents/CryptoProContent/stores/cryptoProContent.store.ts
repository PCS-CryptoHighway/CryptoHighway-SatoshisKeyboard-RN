import { create } from 'zustand';

type CryptoProContentStore = {
  touched: boolean;
  touch: () => void;
};

export const useCryptoProContentStore = create<CryptoProContentStore>(set => ({
  touched: false,
  touch: () => set({ touched: true }),
}));
