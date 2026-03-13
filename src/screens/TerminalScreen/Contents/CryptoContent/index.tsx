import React, { useMemo } from 'react';
import { View } from 'react-native';
import styles from '../../../MarketScreen/styles';
import Spacer from '../../../../components/Spacer';
import { verticalScale } from '../../../../utils/metrics';
import Time from '../../../MarketScreen/LineChart/Time';
import CoinList from '../../../MarketScreen/LineChart/CoinList';
import Chart from '../../../MarketScreen/LineChart/Chart';
import TradeList from '../../../MarketScreen/Trades/TradeList';
import ActionPanel from '../../../MarketScreen/Action';
import CryptoStickyHeader from './components/CryptoStickyHeader';
import { useCryptoContentController } from './hooks/useCryptoContentController';

const CryptoContent = () => {
  const {
    listRef,
    tradeFilter,
    selectedTime,
    isChartActive,
    handleTimeChange,
    handleChartTouchStart,
    handleChartTouchEnd,
    stickyHeaderConfig,
  } = useCryptoContentController();

  const listHeaderComponent = useMemo(
    () => (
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
    ),
    [
      handleChartTouchEnd,
      handleChartTouchStart,
      handleTimeChange,
      selectedTime,
    ],
  );

  const stickyHeader = useMemo(
    () => (
      <CryptoStickyHeader
        tradeFilter={stickyHeaderConfig.tradeFilter}
        onTradeFilterChange={stickyHeaderConfig.setTradeFilter}
      />
    ),
    [stickyHeaderConfig],
  );

  return (
    <View style={[styles.screen, { paddingHorizontal: 0 }]}> 
      <View style={styles.listContainer}>
        <TradeList
          ref={listRef}
          filter={tradeFilter}
          ListHeaderComponent={listHeaderComponent}
          StickyHeaderComponent={stickyHeader}
          scrollEnabled={!isChartActive}
        />
      </View>
      <Spacer height={verticalScale(12)} />
      <View style={styles.actionContainer}>
        <ActionPanel />
      </View>
    </View>
  );
};

export default React.memo(CryptoContent);
