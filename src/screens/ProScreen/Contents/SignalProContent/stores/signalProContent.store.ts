import { create } from 'zustand';
import { SignalProTab } from '../types';

type SignalProContentStore = {
  activeTab: SignalProTab;
  setActiveTab: (tab: SignalProTab) => void;
  fromDate: string | undefined;
  toDate: string | undefined;
  setFromDate: (d: string | undefined) => void;
  setToDate: (d: string | undefined) => void;
};

export const useSignalProContentStore = create<SignalProContentStore>(set => ({
  activeTab: 'current',
  setActiveTab: (tab: SignalProTab) => set({ activeTab: tab }),
  fromDate: undefined,
  toDate: undefined,
  setFromDate: (d: string | undefined) => set({ fromDate: d }),
  setToDate: (d: string | undefined) => set({ toDate: d }),
}));
