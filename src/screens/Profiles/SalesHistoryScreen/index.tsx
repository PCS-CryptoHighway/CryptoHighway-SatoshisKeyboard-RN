import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import React, { useState } from 'react';
import styles from './styles';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../../components/SubHeader';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import BackHeader from '../../../components/BackHeader';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import UnderlineSegmentedPicker from './UnderlineSegmentedPicker';
import TradeItem from '../ProfileScreen/TradeItem';
import InteractiveTradeItem from '../ProfileScreen/InteractiveTradeItem';

// Mock data - Replace with real hooks
const useMockData = () => {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return {
    // Trades (Your Sales)
    userStoreItems: [
      {
        id: '1',
        name: 'Diamond Sword',
        quantity: 2,
        price: '5000',
        currency: 'USD',
        imageUrl: '',
      },
    ],
    isLoadingUserItems: false,
    userItemsError: null,

    // Requests (Bids on your items)
    userStoreItemsBids: [
      {
        id: '1',
        storeItemName: 'Golden',
        storeItemPrice: '3500',
        storeItemCurrency: 'USD',
        bid: '3800',
        currency: 'USD',
        storeItemImageUrl: '',
      },
    ],
    isLoadingUserItemsBids: false,
    userItemsBidsError: null,

    // Your Requests (Your bids)
    userStoreBids: [
      {
        id: '1',
        storeItemName: 'Magic Potion',
        storeItemPrice: '1000',
        storeItemCurrency: 'USD',
        bid: '1200',
        currency: 'USD',
        storeItemImageUrl: '',
      },
    ],
    isLoadingUserStoreBids: false,
    userStoreBidsError: null,

    refreshing,
    onRefresh,
  };
};

const SalesHistoryScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);
  const tabs = ['Trades', 'Requests', 'Your Requests'];

  // Replace with real hooks
  const {
    userStoreItems,
    isLoadingUserItems,
    userItemsError,
    userStoreItemsBids,
    isLoadingUserItemsBids,
    userItemsBidsError,
    userStoreBids,
    isLoadingUserStoreBids,
    userStoreBidsError,
    refreshing,
    onRefresh,
  } = useMockData();

  // Handlers
  const handleDeleteTrade = (id: string) => {
    console.log('Delete trade:', id);
    // Show delete confirmation modal
  };

  const handleAcceptBid = (id: string) => {
    console.log('Accept bid:', id);
    // Show accept confirmation modal
  };

  const handleRejectBid = (id: string) => {
    console.log('Reject bid:', id);
    // Show reject confirmation modal
  };

  const handleRetry = (type: 'trades' | 'requests' | 'yourRequests') => {
    console.log('Retry:', type);
    // Retry loading data
  };

  // Render Tab 0: Trades
  const renderTrades = () => {
    if (isLoadingUserItems && userStoreItems.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (userItemsError && userStoreItems.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text
            style={[
              styles.errorText,
              { color: theme.colors.error, marginBottom: verticalScale(12) },
            ]}
          >
            {userItemsError}
          </Text>
          <Text
            style={[styles.retryButton, { color: theme.colors.primary }]}
            onPress={() => handleRetry('trades')}
          >
            Retry
          </Text>
        </View>
      );
    }

    if (userStoreItems.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: theme.colors.text.muted2 }]}>
            No Sales Yet!
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        <View style={{ marginTop: verticalScale(16) }}>
          {userStoreItems.map(item => (
            <TradeItem
              key={item.id}
              imageName={item.imageUrl}
              tradeText={item.name}
              quantity={item.quantity}
              price={`${item.price} ${item.currency}`}
              onClose={() => handleDeleteTrade(item.id)}
            />
          ))}
        </View>
      </ScrollView>
    );
  };

  // Render Tab 1: Requests (Bids on your items)
  const renderRequests = () => {
    if (isLoadingUserItemsBids && userStoreItemsBids.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (userItemsBidsError && userStoreItemsBids.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text
            style={[
              styles.errorText,
              { color: theme.colors.error, marginBottom: verticalScale(12) },
            ]}
          >
            {userItemsBidsError}
          </Text>
          <Text
            style={[styles.retryButton, { color: theme.colors.primary }]}
            onPress={() => handleRetry('requests')}
          >
            Retry
          </Text>
        </View>
      );
    }

    if (userStoreItemsBids.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: theme.colors.text.muted2 }]}>
            No Requests Yet!
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        <View style={{ marginTop: verticalScale(16) }}>
          {userStoreItemsBids.map(item => (
            <InteractiveTradeItem
              key={item.id}
              isInteractive={true}
              imageName={item.storeItemImageUrl}
              tradeText={item.storeItemName}
              price={`${item.storeItemPrice} ${item.storeItemCurrency}`}
              requestPrice={`${item.bid} ${item.currency}`}
              onAccept={() => handleAcceptBid(item.id)}
              onReject={() => handleRejectBid(item.id)}
            />
          ))}
        </View>
      </ScrollView>
    );
  };

  // Render Tab 2: Your Requests (Your bids)
  const renderYourRequests = () => {
    if (isLoadingUserStoreBids && userStoreBids.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (userStoreBidsError && userStoreBids.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text
            style={[
              styles.errorText,
              { color: theme.colors.error, marginBottom: verticalScale(12) },
            ]}
          >
            {userStoreBidsError}
          </Text>
          <Text
            style={[styles.retryButton, { color: theme.colors.primary }]}
            onPress={() => handleRetry('yourRequests')}
          >
            Retry
          </Text>
        </View>
      );
    }

    if (userStoreBids.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: theme.colors.text.muted2 }]}>
            No Requests Yet!
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        <View style={{ marginTop: verticalScale(16) }}>
          {userStoreBids.map(item => (
            <InteractiveTradeItem
              key={item.id}
              isInteractive={false}
              imageName={item.storeItemImageUrl}
              tradeText={item.storeItemName}
              price={`${item.storeItemPrice} ${item.storeItemCurrency}`}
              requestPrice={`${item.bid} ${item.currency}`}
            />
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <BackHeader
        onPress={() => navigation.goBack()}
        style={{
          paddingHorizontal: horizontalScale(16),
          paddingTop: verticalScale(16),
        }}
      />

      <View
        style={{
          paddingHorizontal: horizontalScale(16),
          marginTop: verticalScale(10),
        }}
      >
        <UnderlineSegmentedPicker
          selection={selectedTab}
          items={tabs}
          onSelectionChange={setSelectedTab}
        />
      </View>

      {/* Tab Content */}
      <View style={{ flex: 1 }}>
        {selectedTab === 0 && renderTrades()}
        {selectedTab === 1 && renderRequests()}
        {selectedTab === 2 && renderYourRequests()}
      </View>
    </View>
  );
};

export default SalesHistoryScreen;
