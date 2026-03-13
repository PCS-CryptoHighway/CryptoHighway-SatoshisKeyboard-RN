import { create } from 'zustand';

type SignalContentStore = {
  lastRefreshAt: number | null;
  markRefreshed: () => void;
};

export const useSignalContentStore = create<SignalContentStore>(set => ({
  lastRefreshAt: null,
  markRefreshed: () => set({ lastRefreshAt: Date.now() }),
}));
