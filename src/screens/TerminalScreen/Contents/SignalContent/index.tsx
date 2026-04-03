import React, { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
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
import { COLORS } from '../../../../theme/colors';

const SignalContent = () => {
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
            tintColor={'#FFFFFF'}
            colors={['#FFFFFF']}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 3,
    backgroundColor: '#031822',
  },
});
