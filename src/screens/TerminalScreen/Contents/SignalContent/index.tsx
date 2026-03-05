import React, { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import TruePositionsCard from '../../../SignalScreen/TruePositionsCard';
import Spacer from '../../../../components/Spacer';
import CurrentMarket from '../../../SignalScreen/CurrentMarket';
import { IPosition } from '../../../../services/market/market.types';
import { TradeCard } from '../../../../components/TradeCard';
import { verticalScale } from '../../../../utils/metrics';
import SignalEmptyState from './components/SignalEmptyState';
import { useSignalContentData } from './hooks/useSignalContentData';

const SignalContent = () => {
  const {
    flatListRef,
    signal,
    positions,
    isLoadingPositions,
    refreshing,
    onRefresh,
  } = useSignalContentData();

  const renderItem = useCallback(({ item }: { item: IPosition }) => {
    return (
      <TradeCard
        variant="POSITION"
        positionId={item.id}
        liqudationPrice={item.liquidationPrice}
        pnlSnapshot={item.pnlUsd}
        size={item.sizeUsd}
        netValue={item.marginUsd}
        entryPrice={item.entryPrice}
        symbol={item.symbol}
        leverage={item.leverage}
        side={item.side}
        source="SIGNAL"
      />
    );
  }, []);

  const listHeader = useMemo(
    () =>
      signal ? (
        <>
          <TruePositionsCard signal={signal} />
          <Spacer height={verticalScale(16)} />
        </>
      ) : null,
    [signal],
  );

  const listFooter = useMemo(
    () => (signal ? <CurrentMarket signal={signal} /> : null),
    [signal],
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={positions}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        ListEmptyComponent={<SignalEmptyState loading={isLoadingPositions} />}
        ItemSeparatorComponent={() => <Spacer height={verticalScale(8)} />}
      />
    </View>
  );
};

export default React.memo(SignalContent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: verticalScale(12),
  },
});
