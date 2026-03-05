import { useCallback, useMemo, useRef, useState } from 'react';
import { TimeOption } from '../../../../MarketScreen/LineChart/Time';
import { useScreenRefresh } from '../../../../../store/refreshStore';
import { TradeListHandle } from '../../../../MarketScreen/Trades/TradeList';
import { DEFAULT_CRYPTO_TIME_OPTION } from '../services/cryptoContent.service';
import { useCryptoContentStore } from '../stores/cryptoContent.store';

export const useCryptoContentController = () => {
  const listRef = useRef<TradeListHandle>(null);
  useScreenRefresh('Market', listRef);

  const tradeFilter = useCryptoContentStore(state => state.tradeFilter);
  const setTradeFilter = useCryptoContentStore(state => state.setTradeFilter);

  const [selectedTime, setSelectedTime] = useState<TimeOption>(
    DEFAULT_CRYPTO_TIME_OPTION,
  );
  const [isChartActive, setIsChartActive] = useState(false);

  const handleTimeChange = useCallback((value: TimeOption) => {
    setSelectedTime(value);
  }, []);

  const handleChartTouchStart = useCallback(() => {
    setIsChartActive(true);
  }, []);

  const handleChartTouchEnd = useCallback(() => {
    setIsChartActive(false);
  }, []);

  const stickyHeaderConfig = useMemo(
    () => ({
      tradeFilter,
      setTradeFilter,
    }),
    [setTradeFilter, tradeFilter],
  );

  return {
    listRef,
    tradeFilter,
    selectedTime,
    isChartActive,
    stickyHeaderConfig,
    handleTimeChange,
    handleChartTouchStart,
    handleChartTouchEnd,
  };
};
