import { create } from 'zustand';

export type CaravanTab = 'gold' | 'usd' | 'items';

type CaravanContentStore = {
  activeTab: CaravanTab;
  setActiveTab: (tab: CaravanTab) => void;
};

export const useCaravanContentStore = create<CaravanContentStore>(set => ({
  activeTab: 'gold',
  setActiveTab: tab => set({ activeTab: tab }),
}));
