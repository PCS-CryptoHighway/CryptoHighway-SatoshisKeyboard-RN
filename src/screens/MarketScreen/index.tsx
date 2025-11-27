import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import LineChart from './LineChart';
import ActionPanel from './Action';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Filter from './Trades/Filter';
import BullBear from './Trades/BullBear';
import TradeList from './Trades/TradeList';
import Time, { TimeOption } from './LineChart/Time';
import CoinList from './LineChart/CoinList';

const MarketScreen = () => {
  const { theme } = useTheme();
  const [tradeFilter, setTradeFilter] = useState<
    'positions' | 'orders' | 'trades'
  >('positions');
  const [selectedTime, setSelectedTime] = useState<TimeOption>('1 m');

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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View
          style={[styles.screen, { backgroundColor: theme.colors.background }]}
        >
          <View style={styles.fixedHeader}>
            <SubHeader />
            <Spacer height={verticalScale(10)} />
            <Time selected={selectedTime} onChange={handleTimeChange} />
            <Spacer height={verticalScale(8)} />
            <CoinList />
            <Spacer height={verticalScale(10)} />
          </View>

          <TradeList
            filter={tradeFilter}
            ListHeaderComponent={ScrollableHeader}
            StickyHeaderComponent={StickyFilterHeader}
          />
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default MarketScreen;
