import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { verticalScale } from '../../../../utils/metrics';
import { useSignalProContentController } from './hooks/useSignalProContentController';
import SignalProTabBar from './components/SignalProTabBar';
import DateFilterBar from './components/DateFilterBar';
import SignalProCurrentView from './components/SignalProCurrentView';
import SignalProHistoryList from './components/SignalProHistoryList';
import SignalProCardsList from './components/SignalProCardsList';

const SignalProContent = () => {
  const [refreshing, setRefreshing] = useState(false);
  const controller = useSignalProContentController();

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await controller.onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={styles.container}>
      <SignalProTabBar
        activeTab={controller.activeTab}
        onTabChange={controller.onTabChange}
      />

      {(controller.activeTab === 'history' ||
        controller.activeTab === 'cards') && (
        <DateFilterBar
          onFromChange={controller.setFromDate}
          onToChange={controller.setToDate}
        />
      )}

      {controller.activeTab === 'current' && (
        <SignalProCurrentView
          signal={controller.signal}
          positions={controller.positions}
          isLoading={controller.isLoadingPositions}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}

      {controller.activeTab === 'history' && (
        <SignalProHistoryList
          items={controller.historyItems}
          isLoading={controller.isLoadingHistory}
          isFetchingNextPage={controller.isFetchingNextHistoryPage}
          hasNextPage={controller.hasNextHistoryPage}
          fetchNextPage={controller.fetchNextHistoryPage}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}

      {controller.activeTab === 'cards' && (
        <SignalProCardsList
          items={controller.cardItems}
          isLoading={controller.isLoadingCards}
          isFetchingNextPage={controller.isFetchingNextCardsPage}
          hasNextPage={controller.hasNextCardsPage}
          fetchNextPage={controller.fetchNextCardsPage}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}
    </View>
  );
};

export default React.memo(SignalProContent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: verticalScale(8),
  },
});
