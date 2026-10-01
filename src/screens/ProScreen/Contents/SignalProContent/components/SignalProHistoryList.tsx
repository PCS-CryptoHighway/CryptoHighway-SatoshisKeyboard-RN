import React, { memo, useCallback } from 'react';
import { FlatList, ActivityIndicator, RefreshControl, View } from 'react-native';
import { ICurrentSignal } from '../../../../TerminalScreen/Contents/SignalContent/services/signal.types';
import SignalHistoryItem from './SignalHistoryItem';
import SignalProEmptyState from './SignalProEmptyState';
import Spacer from '../../../../../components/Spacer';
import { verticalScale } from '../../../../../utils/metrics';
import { useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type SignalProHistoryListProps = {
  items: ICurrentSignal[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean | undefined;
  fetchNextPage: () => void;
  refreshing: boolean;
  onRefresh: () => void;
};

const SignalProHistoryList = ({
  items,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  fetchNextPage,
  refreshing,
  onRefresh,
}: SignalProHistoryListProps) => {
  const r = useRenk();
  const renderItem = useCallback(
    ({ item }: { item: ICurrentSignal }) => <SignalHistoryItem signal={item} />,
    [],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      ListEmptyComponent={<SignalProEmptyState loading={isLoading} />}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={{ paddingVertical: verticalScale(16), alignItems: 'center' }}>
            <ActivityIndicator size="small" color={r('solukIkincil', K.white40)} />
          </View>
        ) : null
      }
      ItemSeparatorComponent={() => <Spacer height={verticalScale(8)} />}
    />
  );
};

export default memo(SignalProHistoryList);
