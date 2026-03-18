import React, { memo, useCallback } from 'react';
import { FlatList, ActivityIndicator, RefreshControl, View } from 'react-native';
import { ISignalCard } from '../../../../TerminalScreen/Contents/SignalContent/services/signal.types';
import SignalCardItem from './SignalCardItem';
import SignalProEmptyState from './SignalProEmptyState';
import Spacer from '../../../../../components/Spacer';
import { verticalScale } from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type SignalProCardsListProps = {
  items: ISignalCard[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean | undefined;
  fetchNextPage: () => void;
  refreshing: boolean;
  onRefresh: () => void;
};

const SignalProCardsList = ({
  items,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  fetchNextPage,
  refreshing,
  onRefresh,
}: SignalProCardsListProps) => {
  const renderItem = useCallback(
    ({ item }: { item: ISignalCard }) => <SignalCardItem card={item} />,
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
            <ActivityIndicator size="small" color={COLORS.white40} />
          </View>
        ) : null
      }
      ItemSeparatorComponent={() => <Spacer height={verticalScale(8)} />}
    />
  );
};

export default memo(SignalProCardsList);
