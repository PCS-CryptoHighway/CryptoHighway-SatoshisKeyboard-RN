import { ITradePair } from '../../../../services/marketplace/marketplace.types';

export type QuoteFilter = 'All' | 'USD' | 'Gold';

export type MerchantProViewModel = {
  searchQuery: string;
  activeQuoteFilter: QuoteFilter;
  filteredPairs: ITradePair[];
};
