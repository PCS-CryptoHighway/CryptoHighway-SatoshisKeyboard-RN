import React, { useMemo } from 'react';
import { View } from 'react-native';
import styles from '../../../MarketScreen/styles';
import Spacer from '../../../../components/Spacer';
import { verticalScale } from '../../../../utils/metrics';
import Symbols from './components/Symbols';
import Chart from './components/Chart';
import TradeList from '../../../MarketScreen/Trades/TradeList';
import ActionPanel from '../../../MarketScreen/Action';
import CryptoStickyHeader from './components/CryptoStickyHeader';
import { useCryptoContentController } from './hooks/useCryptoContentController';
import { useCryptoContentStore } from './stores/cryptoContent.store';

const CryptoContent = () => {
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const {
    listRef,
    tradeFilter,
    isChartActive,
    handleChartTouchStart,
    handleChartTouchEnd,
    stickyHeaderConfig,
  } = useCryptoContentController();

  const listHeaderComponent = useMemo(
    () => (
      <View style={styles.listHeader}>
        <Spacer height={verticalScale(20)} />
        <Symbols />
        <Spacer height={verticalScale(20)} />
        <View
          onTouchStart={handleChartTouchStart}
          onTouchEnd={handleChartTouchEnd}
          onTouchCancel={handleChartTouchEnd}
        >
        <Chart />
        </View>
        <Spacer height={verticalScale(12)} />
      </View>
    ),
    [
      handleChartTouchEnd,
      handleChartTouchStart,
      selectedSymbol,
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
