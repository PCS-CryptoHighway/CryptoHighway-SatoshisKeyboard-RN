import { ITradePair } from '../../../../../services/marketplace/marketplace.types';
import { QuoteFilter } from '../types';

export const QUOTE_FILTERS: QuoteFilter[] = ['All', 'USD', 'Gold'];

export const filterTradePairs = (
  pairs: ITradePair[] | undefined,
  filter: QuoteFilter,
  searchQuery: string,
): ITradePair[] => {
  if (!pairs) return [];

  let filtered = pairs;

  if (filter === 'USD') {
    filtered = filtered.filter(pair => pair.quoteAsset === 'USD');
  }

  if (filter === 'Gold') {
    filtered = filtered.filter(pair => pair.quoteAsset !== 'USD');
  }

  const normalizedQuery = searchQuery.toLowerCase().trim();
  if (!normalizedQuery) return filtered;

  return filtered.filter(
    pair =>
      pair.baseItemName.toLowerCase().includes(normalizedQuery) ||
      pair.quoteItemName?.toLowerCase().includes(normalizedQuery),
  );
};
