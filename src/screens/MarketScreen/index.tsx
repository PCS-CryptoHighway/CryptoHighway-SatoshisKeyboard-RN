import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native'; // Gerekli importlar eklendi
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation(undefined, { keyPrefix: 'market' });
  const [tradeFilter, setTradeFilter] = useState<
    'positions' | 'orders' | 'trades'
  >('positions');
  const [selectedTime, setSelectedTime] = useState<TimeOption>('1 m');

  const handleTimeChange = useCallback(
    (value: TimeOption) => setSelectedTime(value),
    [],
  );

  const filterHeader = useMemo(
    () => (
      <View
        key="filter-header"
        style={[
          styles.filterSticky,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <View style={styles.tradesHeader}>
          <Filter
            value={tradeFilter}
            onChange={value =>
              setTradeFilter(value as 'positions' | 'orders' | 'trades')
            }
          />
          <Spacer width={horizontalScale(8)} />
          <BullBear />
        </View>
        <Spacer height={verticalScale(10)} />
      </View>
    ),
    [theme.colors.background, tradeFilter, setTradeFilter],
  );

  const scrollChildren = [
    <LineChart key="line-chart" />,
    <Spacer key="spacer-2" height={verticalScale(10)} />,
    <ActionPanel key="action-panel" />,
    <Spacer key="spacer-3" height={verticalScale(10)} />,
    filterHeader,
    <TradeList key="trade-list" filter={tradeFilter} />,
  ];

  const stickyIndices = scrollChildren.findIndex(
    child => child && child.key === 'filter-header',
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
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
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.container}
            stickyHeaderIndices={
              stickyIndices >= 0 ? [stickyIndices] : undefined
            }
            showsVerticalScrollIndicator={false}
          >
            {scrollChildren}
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default MarketScreen;
