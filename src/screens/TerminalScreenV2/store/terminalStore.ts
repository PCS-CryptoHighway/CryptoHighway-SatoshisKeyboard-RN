import { create } from 'zustand';

export type FilterType = 'merchants' | 'time' | 'camel';

interface TerminalState {
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;
}

export const useTerminalStore = create<TerminalState>(set => ({
  activeFilter: 'merchants',
  setActiveFilter: filter => set({ activeFilter: filter }),
}));
