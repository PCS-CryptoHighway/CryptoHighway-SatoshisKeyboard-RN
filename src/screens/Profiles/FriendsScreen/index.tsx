import { View, Text, ActivityIndicator, FlatList } from 'react-native';
import React, { useState, useRef } from 'react';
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
import { useRefreshStore } from '../../../store/refreshStore';
import { IFriend, IFriendRequest } from '../../../services/friend/friend.types';
import { refreshScreenData } from '../../../providers/QueryProvider';
const FriendsScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'friendsScreen' });
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const tabs = [t('tabs.friends'), t('tabs.requests')];

  // FlatList refs for scroll to top
  const friendsListRef = useRef<FlatList<IFriend>>(null);
  const requestsListRef = useRef<FlatList<IFriendRequest>>(null);

  const { registerRefresh, unregisterRefresh } = useRefreshStore();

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

  // Flatten friends data
  const friends = React.useMemo(() => {
    if (!friendsData) return [];
    return friendsData.pages.flatMap(page => page.data);
  }, [friendsData]);

  // Flatten requests data
  const requests = React.useMemo(() => {
    if (!requestsData) return [];
    return requestsData.pages.flatMap(page => page.data);
  }, [requestsData]);

  const handleDeleteFriend = (friendId: string) => {
    SheetAPI.open(
      'dialog',
      {
        title: t('deleteDialog.title'),
        message: t('deleteDialog.message'),
        secondary: {
          label: t('deleteDialog.cancel'),
          onPress: () => {},
        },
        primary: {
          label: t('deleteDialog.delete'),
          onPress: () => {
            // TODO: Implement delete friend API call
            console.log('Delete friend', friendId);
          },
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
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
          onPress: () => {
            acceptMutation.mutate(requestId);
          },
        },
        secondary: {
          label: t('acceptDialog.cancel'),
          onPress: () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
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
          onPress: () => {
            rejectMutation.mutate(requestId);
          },
        },
        secondary: {
          label: t('rejectDialog.cancel'),
          onPress: () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
    );
  };

  // Custom refresh handler - tab reset + scroll + data refresh
  const handleRefresh = React.useCallback(async () => {
    // 1. Tab'ı ilk haline döndür (Friends tab'ına)
    setSelectedTab(0);

    // 2. Scroll to top - friends listesine
    if (friendsListRef.current) {
      friendsListRef.current.scrollToOffset({ offset: 0, animated: true });
    }

    // 3. React-query data refresh (friends ve friendRequests)
    setRefreshing(true);
    try {
      await Promise.all([refetchFriends(), refetchRequests()]);
    } finally {
      setRefreshing(false);
    }

    // Ekstra güvenlik için global query invalidate
    refreshScreenData('Friends');
  }, [refetchFriends, refetchRequests]);

  // RefreshStore'a custom handler'ı kaydet
  React.useEffect(() => {
    registerRefresh('Friends', handleRefresh);
    return () => {
      unregisterRefresh('Friends');
    };
  }, [handleRefresh, registerRefresh, unregisterRefresh]);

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

      {selectedTab === 0 && (
        <View style={{ flex: 1 }}>
          {isFriendsLoading ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <ActivityIndicator color={theme.colors.primary} size="large" />
            </View>
          ) : friends.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: horizontalScale(16),
              }}
            >
              <Text
                style={{
                  color: theme.colors.text.muted2,
                  textAlign: 'center',
                  fontSize: 14,
                }}
              >
                {t('empty.friends')}
              </Text>
            </View>
          ) : (
            <FlatList
              ref={friendsListRef}
              data={friends}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <FriendsDetailItem
                  username={item.username}
                  avatar={item.avatarUrl}
                  onDelete={() => handleDeleteFriend(item.id)}
                />
              )}
              onEndReached={() => {
                if (hasNextFriends && !isFetchingNextFriends) {
                  fetchNextFriends();
                }
              }}
              onEndReachedThreshold={0.5}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              ListFooterComponent={
                isFetchingNextFriends ? (
                  <View style={{ paddingVertical: verticalScale(16) }}>
                    <ActivityIndicator color={theme.colors.primary} />
                  </View>
                ) : null
              }
              contentContainerStyle={{ paddingBottom: verticalScale(16) }}
            />
          )}
        </View>
      )}
      {selectedTab === 1 && (
        <View style={{ flex: 1 }}>
          {isRequestsLoading ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <ActivityIndicator color={theme.colors.primary} size="large" />
            </View>
          ) : requests.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: horizontalScale(16),
              }}
            >
              <Text
                style={{
                  color: theme.colors.text.muted2,
                  textAlign: 'center',
                  fontSize: 14,
                }}
              >
                {t('empty.requests')}
              </Text>
            </View>
          ) : (
            <FlatList
              ref={requestsListRef}
              data={requests}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <FriendsRequestDetailItem
                  username={item.username}
                  avatar={item.avatarUrl}
                  onAccept={() => handleAcceptRequest(item.id)}
                  onReject={() => handleRejectRequest(item.id)}
                />
              )}
              onEndReached={() => {
                if (hasNextRequests && !isFetchingNextRequests) {
                  fetchNextRequests();
                }
              }}
              onEndReachedThreshold={0.5}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              ListFooterComponent={
                isFetchingNextRequests ? (
                  <View style={{ paddingVertical: verticalScale(16) }}>
                    <ActivityIndicator color={theme.colors.primary} />
                  </View>
                ) : null
              }
              contentContainerStyle={{ paddingBottom: verticalScale(16) }}
            />
          )}
        </View>
      )}
    </View>
  );
};

export default FriendsScreen;
