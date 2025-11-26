import React, { useMemo, useState } from 'react';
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

const MarketScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'market' });
  const [tradeFilter, setTradeFilter] = useState<string>('positions');

  const stickyHeader = useMemo(
    () => (
      <View
        key="trades-header"
        style={[
          styles.stickyHeaderWrapper,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <View style={styles.tradesHeader}>
          <Filter value={tradeFilter} onChange={setTradeFilter} />
          <Spacer width={horizontalScale(8)} />
          <BullBear />
        </View>
        <Spacer height={verticalScale(10)} />
      </View>
    ),
    [theme.colors.background, tradeFilter, setTradeFilter],
  );

  const scrollChildren = [
    <SubHeader key="subheader" />,
    <Spacer key="spacer-1" height={verticalScale(10)} />,
    <LineChart key="line-chart" />,
    <Spacer key="spacer-2" height={verticalScale(10)} />,
    <ActionPanel key="action-panel" />,
    <Spacer key="spacer-3" height={verticalScale(10)} />,
    stickyHeader,
    <TradeList key="trade-list" filter={tradeFilter} />,
  ];

  const stickyIndex = scrollChildren.findIndex(
    child => child && child.key === 'trades-header',
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          style={{ flex: 1, backgroundColor: theme.colors.background }}
          contentContainerStyle={styles.container}
          stickyHeaderIndices={stickyIndex >= 0 ? [stickyIndex] : undefined}
          showsVerticalScrollIndicator={false}
        >
          {scrollChildren}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default MarketScreen;
