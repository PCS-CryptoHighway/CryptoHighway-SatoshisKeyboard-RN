import { useCallback, useMemo } from 'react';
import { useTradePairs } from '../../../../../hook/marketplace/marketplace.hook';
import { useAppNavigation } from '../../../../../hooks/useAppNavigation';
import { useTerminalStore } from '../../../../TerminalScreen/store/terminalStore';
import { ITradePair } from '../../../../../services/marketplace/marketplace.types';
import { filterTradePairs } from '../services/merchantProContent.service';
import { useMerchantProContentStore } from '../stores/merchantProContent.store';
import { QuoteFilter } from '../types';

export const useMerchantProContentController = () => {
  const { data: pairs, isLoading } = useTradePairs();
  const { navigateTo } = useAppNavigation();
  const setSelectedPair = useTerminalStore(state => state.setSelectedPair);

  const searchQuery = useMerchantProContentStore(state => state.searchQuery);
  const activeQuoteFilter = useMerchantProContentStore(
    state => state.activeQuoteFilter,
  );
  const setSearchQuery = useMerchantProContentStore(state => state.setSearchQuery);
  const setActiveQuoteFilter = useMerchantProContentStore(
    state => state.setActiveQuoteFilter,
  );

  const filteredPairs = useMemo(
    () => filterTradePairs(pairs, activeQuoteFilter, searchQuery),
    [activeQuoteFilter, pairs, searchQuery],
  );

  const handlePairPress = useCallback(
    (pair: ITradePair) => {
      setSelectedPair(pair);
      navigateTo('TradePairDetailScreen', { pair });
    },
    [navigateTo, setSelectedPair],
  );

  const handleFilterChange = useCallback(
    (filter: QuoteFilter) => {
      setActiveQuoteFilter(filter);
    },
    [setActiveQuoteFilter],
  );

  return {
    searchQuery,
    activeQuoteFilter,
    filteredPairs,
    isLoading,
    setSearchQuery,
    handleFilterChange,
    handlePairPress,
  };
};
