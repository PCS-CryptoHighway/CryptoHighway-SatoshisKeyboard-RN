import React, { useEffect, useRef, useMemo, useCallback } from 'react';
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
import { useTerminalStore } from '../../store/terminalStore';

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

  const scrollToTopTrigger = useTerminalStore(s => s.scrollToTopTrigger);
  const scrollOffsetRef = useRef(0);
  const isFirstMount = useRef(true);

  const handleScroll = useCallback((event: any) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (scrollToTopTrigger === 0) return;

    if (scrollOffsetRef.current <= 5) {
      listRef.current?.refetch();
    } else {
      listRef.current?.scrollToTop();
    }
  }, [scrollToTopTrigger, listRef]);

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
        <Spacer height={verticalScale(8)} />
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
        <Spacer height={verticalScale(12)} />
      </View>
    ),
    [handleChartTouchEnd, handleChartTouchStart, selectedSymbol, navigateTo],
  );

  const stickyHeader = useMemo(() => <TradesFilter />, []);

  const handleSymbolPress = useCallback(
    (symbol: string) => {
      if (symbol === selectedSymbol) {
        // Same coin tapped → scroll to top or refresh
        if (scrollOffsetRef.current <= 5) {
          listRef.current?.refetch();
        } else {
          listRef.current?.scrollToTop();
        }
      } else {
        // Different coin → always scroll to top
        listRef.current?.scrollToTop();
      }
    },
    [selectedSymbol, listRef],
  );

  return (
    <View style={[styles.screen, { paddingHorizontal: 0 }]}>
      <Spacer height={3} />
      <Symbols onSymbolPress={handleSymbolPress} />
      <Spacer height={3} />
      <View style={styles.listContainer}>
        <TradeList
          ref={listRef}
          filter={tradeFilter}
          ListHeaderComponent={listHeaderComponent}
          StickyHeaderComponent={stickyHeader}
          scrollEnabled={!isChartActive}
          onScroll={handleScroll}
        />
      </View>
    </View>
  );
};

export default React.memo(CryptoContent);
