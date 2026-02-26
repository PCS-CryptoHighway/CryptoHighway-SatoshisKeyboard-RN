import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from 'react-native';
import React, { useState, useCallback, useMemo } from 'react';
import styles from './styles';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import BackHeader from '../../../components/BackHeader';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import UnderlineSegmentedPicker from '../SalesHistoryScreen/UnderlineSegmentedPicker';
import FriendsDetailItem from './FriendsDetailItem';
import FriendsRequestDetailItem from './FriendsRequestDetailItem';
import { SheetAPI } from '../../../store/sheetStore';
import {
  useFriends,
  useFriendRequests,
  useAcceptFriendRequest,
  useRejectFriendRequest,
} from '../../../hook/profile/profile.hook';
import { useTranslation } from 'react-i18next';
import Spacer from '../../../components/Spacer';

const FriendsScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'friendsScreen' });
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const tabs = [t('tabs.friends'), t('tabs.requests')];

  // Hooks
  const {
    data: friendsData,
    isLoading: isFriendsLoading,
    fetchNextPage: fetchNextFriends,
    hasNextPage: hasNextFriends,
    isFetchingNextPage: isFetchingNextFriends,
    refetch: refetchFriends,
  } = useFriends();

  const {
    data: requestsData,
    isLoading: isRequestsLoading,
    fetchNextPage: fetchNextRequests,
    hasNextPage: hasNextRequests,
    isFetchingNextPage: isFetchingNextRequests,
    refetch: refetchRequests,
  } = useFriendRequests();

  const acceptMutation = useAcceptFriendRequest();
  const rejectMutation = useRejectFriendRequest();

  // Dinamik Veri ve Durum Yönetimi
  const listData = useMemo(() => {
    if (selectedTab === 0)
      return friendsData?.pages.flatMap(page => page.data) ?? [];
    return requestsData?.pages.flatMap(page => page.data) ?? [];
  }, [selectedTab, friendsData, requestsData]);

  const isLoading = selectedTab === 0 ? isFriendsLoading : isRequestsLoading;
  const isFetchingNextPage =
    selectedTab === 0 ? isFetchingNextFriends : isFetchingNextRequests;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (selectedTab === 0) await refetchFriends();
    else await refetchRequests();
    setRefreshing(false);
  }, [selectedTab, refetchFriends, refetchRequests]);

  const handleLoadMore = () => {
    if (selectedTab === 0 && hasNextFriends && !isFetchingNextFriends)
      fetchNextFriends();
    if (selectedTab === 1 && hasNextRequests && !isFetchingNextRequests)
      fetchNextRequests();
  };

  // Dialog Handlers
  const handleDeleteFriend = (friendId: string) => {
    SheetAPI.open(
      'dialog',
      {
        title: t('deleteDialog.title'),
        message: t('deleteDialog.message'),
        secondary: { label: t('deleteDialog.cancel'), onPress: () => {} },
        primary: {
          label: t('deleteDialog.delete'),
          onPress: () => console.log('Delete friend', friendId),
        },
      },
      { snapPoints: ['30%'] },
    );
  };

  const handleAcceptRequest = (requestId: string) => {
    SheetAPI.open(
      'dialog',
      {
        title: t('acceptDialog.title'),
        message: t('acceptDialog.message'),
        primary: {
          label: t('acceptDialog.accept'),
          onPress: () => acceptMutation.mutate(requestId),
        },
        secondary: { label: t('acceptDialog.cancel'), onPress: () => {} },
      },
      { snapPoints: ['30%'] },
    );
  };

  const handleRejectRequest = (requestId: string) => {
    SheetAPI.open(
      'dialog',
      {
        title: t('rejectDialog.title'),
        message: t('rejectDialog.message'),
        primary: {
          label: t('rejectDialog.reject'),
          onPress: () => rejectMutation.mutate(requestId),
        },
        secondary: { label: t('rejectDialog.cancel'), onPress: () => {} },
      },
      { snapPoints: ['30%'] },
    );
  };

  const renderItem = ({ item }: { item: any }) => {
    if (selectedTab === 0) {
      return (
        <FriendsDetailItem
          username={item.username}
          avatar={item.avatarUrl}
          onDelete={() => handleDeleteFriend(item.id)}
        />
      );
    }
    return (
      <FriendsRequestDetailItem
        username={item.username}
        avatar={item.avatarUrl}
        onAccept={() => handleAcceptRequest(item.id)}
        onReject={() => handleRejectRequest(item.id)}
      />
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
          marginBottom: verticalScale(16),
        }}
      >
        <UnderlineSegmentedPicker
          selection={selectedTab}
          items={tabs}
          onSelectionChange={setSelectedTab}
        />
      </View>

      <FlatList
        data={listData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{
          paddingBottom: verticalScale(16),
          flexGrow: 1,
        }}
        ItemSeparatorComponent={useCallback(
          () => (
            <Spacer height={verticalScale(8)} />
          ),
          [],
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={useCallback(
          () => (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: horizontalScale(16),
              }}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.colors.primary} size="large" />
              ) : (
                <Text
                  style={{
                    color: theme.colors.text.muted2,
                    textAlign: 'center',
                    fontSize: 14,
                  }}
                >
                  {selectedTab === 0 ? t('empty.friends') : t('empty.requests')}
                </Text>
              )}
            </View>
          ),
          [
            isLoading,
            theme.colors.primary,
            theme.colors.text.muted2,
            selectedTab,
            t,
          ],
        )}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={{ paddingVertical: verticalScale(16) }}>
              <ActivityIndicator color={theme.colors.primary} />
            </View>
          ) : null
        }
      />
    </View>
  );
};

export default FriendsScreen;
