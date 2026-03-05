import { useCallback, useRef, useState } from 'react';
import { FlatList } from 'react-native';
import { useCurrentSignal, useSignalPositions } from '../../../../../hook/signal.hook';
import { useScreenRefresh } from '../../../../../store/refreshStore';
import { IPosition } from '../../../../../services/market/market.types';
import { normalizeSignalPositions } from '../services/signalContent.service';
import { useSignalContentStore } from '../stores/signalContent.store';

export const useSignalContentData = () => {
  const flatListRef = useRef<FlatList<IPosition>>(null);
  useScreenRefresh('Signal', flatListRef);

  const [refreshing, setRefreshing] = useState(false);
  const markRefreshed = useSignalContentStore(state => state.markRefreshed);

  const { data: signal, refetch: refetchSignal } = useCurrentSignal();
  const {
    data: positions,
    isLoading: isLoadingPositions,
    refetch: refetchPositions,
  } = useSignalPositions();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchPositions();
      await refetchSignal();
      markRefreshed();
    } finally {
      setRefreshing(false);
    }
  }, [markRefreshed, refetchPositions, refetchSignal]);

  return {
    flatListRef,
    signal,
    positions: normalizeSignalPositions(positions?.data),
    isLoadingPositions,
    refreshing,
    onRefresh,
  };
};
