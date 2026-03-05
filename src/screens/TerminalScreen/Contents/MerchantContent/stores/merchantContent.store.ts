import { create } from 'zustand';

type MerchantContentStore = {
  isBootstrapped: boolean;
  markBootstrapped: () => void;
};

export const useMerchantContentStore = create<MerchantContentStore>(set => ({
  isBootstrapped: false,
  markBootstrapped: () => set({ isBootstrapped: true }),
}));
