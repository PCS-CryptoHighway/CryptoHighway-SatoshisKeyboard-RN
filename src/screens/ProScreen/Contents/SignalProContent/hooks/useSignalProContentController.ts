import { useCallback } from 'react';
import { useSignalProContentStore } from '../stores/signalProContent.store';
import {
  useCurrentSignal,
  useSignalPositions,
  useExecuteSignal,
  useSignalHistory,
  useSignalCards,
} from '../../../../TerminalScreen/Contents/SignalContent/hooks/signal.hook';
import { SignalProTab } from '../types';

export const useSignalProContentController = () => {
  const activeTab = useSignalProContentStore(state => state.activeTab);
  const setActiveTab = useSignalProContentStore(state => state.setActiveTab);
  const fromDate = useSignalProContentStore(state => state.fromDate);
  const toDate = useSignalProContentStore(state => state.toDate);
  const setFromDate = useSignalProContentStore(state => state.setFromDate);
  const setToDate = useSignalProContentStore(state => state.setToDate);

  const onTabChange = useCallback(
    (tab: SignalProTab) => {
      setActiveTab(tab);
    },
    [setActiveTab],
  );

  // Current tab data
  const { data: signal, refetch: refetchSignal } = useCurrentSignal();
  const {
    data: positionsData,
    isLoading: isLoadingPositions,
    refetch: refetchPositions,
  } = useSignalPositions();
  const { mutate: executeSignal, isPending: isExecuting } = useExecuteSignal();

  // History tab data
  const {
    data: historyData,
    fetchNextPage: fetchNextHistoryPage,
    hasNextPage: hasNextHistoryPage,
    isLoading: isLoadingHistory,
    isFetchingNextPage: isFetchingNextHistoryPage,
    refetch: refetchHistory,
  } = useSignalHistory({
    from: fromDate,
    to: toDate,
    enabled: activeTab === 'history',
  });

  // Cards tab data
  const {
    data: cardsData,
    fetchNextPage: fetchNextCardsPage,
    hasNextPage: hasNextCardsPage,
    isLoading: isLoadingCards,
    isFetchingNextPage: isFetchingNextCardsPage,
    refetch: refetchCards,
  } = useSignalCards({
    from: fromDate,
    to: toDate,
    includeCurrent: true,
    enabled: activeTab === 'cards',
  });

  const historyItems = historyData?.pages.flatMap(page => page.data) ?? [];
  const cardItems = cardsData?.pages.flatMap(page => page.data) ?? [];
  const positions = positionsData?.data ?? [];

  const onRefresh = useCallback(async () => {
    if (activeTab === 'current') {
      await Promise.all([refetchSignal(), refetchPositions()]);
    } else if (activeTab === 'history') {
      await refetchHistory();
    } else {
      await refetchCards();
    }
  }, [activeTab, refetchSignal, refetchPositions, refetchHistory, refetchCards]);

  return {
    activeTab,
    onTabChange,
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    // Current
    signal,
    positions,
    isLoadingPositions,
    executeSignal,
    isExecuting,
    // History
    historyItems,
    fetchNextHistoryPage,
    hasNextHistoryPage,
    isLoadingHistory,
    isFetchingNextHistoryPage,
    // Cards
    cardItems,
    fetchNextCardsPage,
    hasNextCardsPage,
    isLoadingCards,
    isFetchingNextCardsPage,
    // Refresh
    onRefresh,
  };
};
