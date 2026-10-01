import React, { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import TruePositionsCard from './components/TruePositionsCard';
import StreakBar from './components/StreakBar';
import SignalReactionsBar from './components/SignalReactionsBar';
import Spacer from '../../../../components/Spacer';
import CurrentMarket from './components/CurrentMarket';
import { IPosition } from '../../../../services/market/market.types';
import { SignalCard } from '../../components/TradeCards';
import { verticalScale } from '../../../../utils/metrics';
import SignalEmptyState from './components/SignalEmptyState';
import { useSignalContentData } from './hooks/useSignalContentData';
import { useScrollToTopOrRefresh } from '../../hooks/useScrollToTopOrRefresh';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

const SignalContent = () => {
  const r = useRenk();
  const styles = useStyles();
  const {
    flatListRef,
    signal,
    positions,
    isLoadingPositions,
    refreshing,
    onRefresh,
  } = useSignalContentData();

  const { handleScroll } = useScrollToTopOrRefresh(flatListRef, onRefresh);

  const renderItem = useCallback(({ item }: { item: IPosition }) => {
    return <SignalCard position={item} />;
  }, []);

  const listHeader = useMemo(
    () =>
      signal ? (
        <>
          <CurrentMarket signal={signal} />
          <StreakBar />
          <Spacer height={verticalScale(8)} />
          <TruePositionsCard signal={signal} />
          <Spacer height={verticalScale(8)} />
          <SignalReactionsBar signalId={signal.id} />
          <Spacer height={verticalScale(16)} />
        </>
      ) : null,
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
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={r('metin', K.white)}
            colors={[r('metin', K.white)]}
            progressBackgroundColor={'transparent'}
          />
        }
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={<SignalEmptyState loading={isLoadingPositions} />}
        ItemSeparatorComponent={() => <Spacer height={verticalScale(8)} />}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      />
    </View>
  );
};

export default React.memo(SignalContent);

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    marginTop: 3,
    backgroundColor: r('zemin', K.black2),
  },
}));
