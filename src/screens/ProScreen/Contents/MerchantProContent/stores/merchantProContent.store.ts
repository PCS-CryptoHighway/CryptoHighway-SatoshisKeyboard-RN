import { create } from 'zustand';
import { QuoteFilter } from '../types';

type MerchantProContentStore = {
  searchQuery: string;
  activeQuoteFilter: QuoteFilter;
  setSearchQuery: (value: string) => void;
  setActiveQuoteFilter: (value: QuoteFilter) => void;
};

export const useMerchantProContentStore = create<MerchantProContentStore>(set => ({
  searchQuery: '',
  activeQuoteFilter: 'All',
  setSearchQuery: searchQuery => set({ searchQuery }),
  setActiveQuoteFilter: activeQuoteFilter => set({ activeQuoteFilter }),
}));
