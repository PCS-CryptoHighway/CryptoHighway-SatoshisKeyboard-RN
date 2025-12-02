import React, { useMemo, useState, useCallback, useRef } from 'react';
import { View } from 'react-native';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import LineChart from './LineChart';
import ActionPanel from './Action';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Filter from './Trades/Filter';
import BullBear from './Trades/BullBear';
import TradeList, { TradeListHandle } from './Trades/TradeList';
import Time, { TimeOption } from './LineChart/Time';
import CoinList from './LineChart/CoinList';
import { useScreenRefresh } from '../../store/refreshStore';

const MarketScreen = () => {
  const { theme } = useTheme();
  const listRef = useRef<TradeListHandle>(null);
  const [tradeFilter, setTradeFilter] = useState<
    'positions' | 'orders' | 'trades'
  >('positions');
  const [selectedTime, setSelectedTime] = useState<TimeOption>('1 m');

  // Sayfa yenileme için hook - scroll to top + data refresh
  useScreenRefresh('Market', listRef);

  const handleTimeChange = useCallback(
    (value: TimeOption) => setSelectedTime(value),
    [],
  );

  const ScrollableHeader = useMemo(() => {
    return (
      <View>
        <LineChart />
        <Spacer height={verticalScale(10)} />
        <ActionPanel />
        <Spacer height={verticalScale(10)} />
      </View>
    );
  }, []);

  const StickyFilterHeader = useMemo(() => {
    return (
      <View>
        <View style={styles.tradesHeader}>
          <Filter
            value={tradeFilter}
            onChange={value => setTradeFilter(value as any)}
          />
          <Spacer width={horizontalScale(8)} />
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
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
      <View style={[styles.screen]}>
        <View style={styles.fixedHeader}>
          <Spacer height={verticalScale(10)} />
          <Time selected={selectedTime} onChange={handleTimeChange} />
          <Spacer height={verticalScale(8)} />
          <CoinList />
          <Spacer height={verticalScale(10)} />
        </View>

        <TradeList
          ref={listRef}
          filter={tradeFilter}
          ListHeaderComponent={ScrollableHeader}
          StickyHeaderComponent={StickyFilterHeader}
        />
      </View>
    </View>
  );
};

export default MarketScreen;
