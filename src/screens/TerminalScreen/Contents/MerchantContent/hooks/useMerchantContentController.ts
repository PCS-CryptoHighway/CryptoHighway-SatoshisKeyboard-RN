import { useEffect } from 'react';
import { useTradePairs } from '../../../../../hook/marketplace/marketplace.hook';
import { useTerminalStore } from '../../../store/terminalStore';
import { pickDefaultTradePair } from '../services/merchantContent.service';
import { useMerchantContentStore } from '../stores/merchantContent.store';

export const useMerchantContentController = () => {
  const selectedPair = useTerminalStore(state => state.selectedPair);
  const setSelectedPair = useTerminalStore(state => state.setSelectedPair);
  const orderMode = useTerminalStore(state => state.orderMode);
  const setOrderMode = useTerminalStore(state => state.setOrderMode);
  const { data: pairs } = useTradePairs();

  const isBootstrapped = useMerchantContentStore(state => state.isBootstrapped);
  const markBootstrapped = useMerchantContentStore(state => state.markBootstrapped);

  useEffect(() => {
    if (selectedPair || isBootstrapped) return;
    const defaultPair = pickDefaultTradePair(pairs);
    if (!defaultPair) return;

    setSelectedPair(defaultPair);
    markBootstrapped();
  }, [isBootstrapped, markBootstrapped, pairs, selectedPair, setSelectedPair]);

  return {
    selectedPair,
    orderMode,
    setOrderMode,
  };
};
