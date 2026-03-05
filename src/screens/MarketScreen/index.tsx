import React, { useMemo, useState, useCallback, useRef } from 'react';
import { View } from 'react-native';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import ActionPanel from './Action';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Filter from './Trades/Filter';
import BullBear from './Trades/BullBear';
import TradeList, { TradeListHandle } from './Trades/TradeList';
import Time, { TimeOption } from './LineChart/Time';
import CoinList from './LineChart/CoinList';
import Chart from './LineChart/Chart';
import { useScreenRefresh } from '../../store/refreshStore';

const MarketScreen = () => {
  const { theme } = useTheme();
  const listRef = useRef<TradeListHandle>(null);
  const [tradeFilter, setTradeFilter] = useState<
    'positions' | 'orders' | 'trades'
  >('positions');
  const [selectedTime, setSelectedTime] = useState<TimeOption>('1s');
  const [isChartActive, setIsChartActive] = useState(false);

  useScreenRefresh('Market', listRef);

  const handleTimeChange = useCallback(
    (value: TimeOption) => setSelectedTime(value),
    [],
  );

  const handleChartTouchStart = useCallback(() => {
    setIsChartActive(true);
  }, []);

  const handleChartTouchEnd = useCallback(() => {
    setIsChartActive(false);
  }, []);

  const ListHeaderComponent = useMemo(() => {
    return (
      <View style={styles.listHeader}>
        <Spacer height={verticalScale(10)} />
        <Time selected={selectedTime} onChange={handleTimeChange} />
        <Spacer height={verticalScale(8)} />
        <CoinList />
        <Spacer height={verticalScale(12)} />
        <View
          onTouchStart={handleChartTouchStart}
          onTouchEnd={handleChartTouchEnd}
          onTouchCancel={handleChartTouchEnd}
        >
          <Chart interval={selectedTime} />
        </View>
        <Spacer height={verticalScale(12)} />
      </View>
    );
  }, [
    handleTimeChange,
    selectedTime,
    handleChartTouchStart,
    handleChartTouchEnd,
  ]);
  const StickyFilterHeader = useMemo(() => {
    return (
      <View>
        <View style={styles.tradesHeader}>
          <Filter
            value={tradeFilter}
            onChange={value => setTradeFilter(value as any)}
          />
          <View style={{ flex: 1 }} />
          <BullBear />
        </View>
        <Spacer height={verticalScale(10)} />
      </View>
    );
  }, [tradeFilter]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} pool="MARKET" />
      <View style={[styles.screen]}>
        <View style={styles.listContainer}>
          <TradeList
            ref={listRef}
            filter={tradeFilter}
            ListHeaderComponent={ListHeaderComponent}
            StickyHeaderComponent={StickyFilterHeader}
            scrollEnabled={!isChartActive}
          />
        </View>
        <Spacer height={verticalScale(12)} />
        <View style={styles.actionContainer}>
          <ActionPanel />
        </View>
      </View>
    </View>
  );
};

export default MarketScreen;
