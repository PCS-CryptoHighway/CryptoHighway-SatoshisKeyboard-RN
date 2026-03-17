import { create } from 'zustand';

export type CaravanTab = 'items' | 'gold' | 'usd';

type CaravanContentStore = {
  activeTab: CaravanTab;
  setActiveTab: (tab: CaravanTab) => void;
};

export const useCaravanContentStore = create<CaravanContentStore>(set => ({
  activeTab: 'items',
  setActiveTab: tab => set({ activeTab: tab }),
}));
