import React, { useMemo } from 'react';
import { View } from 'react-native';
import styles from './styles';
import Spacer from '../../../../components/Spacer';
import { verticalScale } from '../../../../utils/metrics';
import Symbols from './components/Symbols';
import SymbolStats from './components/SymbolStats';
import Chart from './components/Chart';
import TradeList from './components/TradeList';
import { useCryptoContentController } from './hooks/useCryptoContentController';
import { useCryptoContentStore } from './stores/cryptoContent.store';
import TradesFilter from './components/TradesFilter';
import Button from '../../../../components/Button';
import { COLORS } from '../../../../theme/colors';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';

const CryptoContent = () => {
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const { navigateTo } = useAppNavigation();
  const {
    listRef,
    tradeFilter,
    isChartActive,
    handleChartTouchStart,
    handleChartTouchEnd,
  } = useCryptoContentController();

  const listHeaderComponent = useMemo(
    () => (
      <View style={styles.listHeader}>
        <SymbolStats />
        <Spacer height={verticalScale(12)} />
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
    [handleChartTouchEnd, handleChartTouchStart, selectedSymbol],
  );

  const stickyHeader = useMemo(() => <TradesFilter />, []);

  return (
    <View style={[styles.screen, { paddingHorizontal: 0 }]}>
      <Spacer height={verticalScale(12)} />
      <Symbols />
      <Spacer height={verticalScale(12)} />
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
        <Button
          style={[styles.actionButton, styles.actionButtonText]}
          label={'Long'}
          onPress={() =>
            navigateTo('CreateOrderScreen', {
              symbol: selectedSymbol,
              initialSide: 'LONG',
            })
          }
          color={[COLORS.tradeBuyDim, COLORS.tradeBuy]}
        />
        <Button
          style={[styles.actionButton, styles.actionButtonText]}
          label={'Short'}
          onPress={() =>
            navigateTo('CreateOrderScreen', {
              symbol: selectedSymbol,
              initialSide: 'SHORT',
            })
          }
          color={[COLORS.tradeSellDim, COLORS.tradeSell]}
        />
      </View>
    </View>
  );
};

export default React.memo(CryptoContent);
