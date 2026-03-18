import React, { memo, useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, View, StyleSheet } from 'react-native';
import { IPosition } from '../../../../../services/market/market.types';
import { ICurrentSignal } from '../../../../TerminalScreen/Contents/SignalContent/services/signal.types';
import TruePositionsCard from '../../../../TerminalScreen/Contents/SignalContent/components/TruePositionsCard';
import CurrentMarket from '../../../../TerminalScreen/Contents/SignalContent/components/CurrentMarket';
import { SignalCard } from '../../../../TerminalScreen/components/TradeCards';
import Spacer from '../../../../../components/Spacer';
import { verticalScale } from '../../../../../utils/metrics';
import SignalProEmptyState from './SignalProEmptyState';

type SignalProCurrentViewProps = {
  signal: ICurrentSignal | undefined;
  positions: IPosition[];
  isLoading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
};

const SignalProCurrentView = ({
  signal,
  positions,
  isLoading,
  refreshing,
  onRefresh,
}: SignalProCurrentViewProps) => {
  const renderItem = useCallback(({ item }: { item: IPosition }) => {
    return <SignalCard position={item} />;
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
    <FlatList
      data={positions}
      keyExtractor={item => item.id}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      renderItem={renderItem}
      ListHeaderComponent={listHeader}
      ListFooterComponent={listFooter}
      ListEmptyComponent={<SignalProEmptyState loading={isLoading} />}
      ItemSeparatorComponent={() => <Spacer height={verticalScale(8)} />}
    />
  );
};

export default memo(SignalProCurrentView);
