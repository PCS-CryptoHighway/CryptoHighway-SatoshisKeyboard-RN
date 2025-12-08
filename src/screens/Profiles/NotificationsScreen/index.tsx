import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from 'react';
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
import GenericFilter, { FilterItem } from './GenericFilter';
import NotificationsItem from '../ProfileScreen/NotificationsItem';
import Users from '../../../assets/icons/Users.svg';
import Storefront from '../../../assets/icons/Storefront.svg';
import styles from './styles';
import { useNotifications } from '../../../hook/notification.hook';
import {
  INotification,
  NotificationTopic,
} from '../../../services/notification/notification.types';
import Wallet from '../../../assets/icons/Wallet.svg';
import Signal from '../../../assets/icons/signal.svg';
import Mail from '../../../assets/icons/email.svg';
import { useTranslation } from 'react-i18next';
import { useRefreshStore } from '../../../store/refreshStore';

type FilterId =
  | 'all'
  | 'marketplace'
  | 'trade'
  | 'social'
  | 'system'
  | 'marketing';

const filterConfig: Array<{ id: FilterId; topic?: NotificationTopic }> = [
  { id: 'all' },
  { id: 'marketplace', topic: 'MARKETPLACE' },
  { id: 'trade', topic: 'TRADE' },
  { id: 'social', topic: 'SOCIAL' },
  { id: 'system', topic: 'SYSTEM' },
  { id: 'marketing', topic: 'MARKETING' },
];

const NotificationsScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t } = useTranslation(undefined, { keyPrefix: 'notificationsScreen' });
  const [selectedFilter, setSelectedFilter] = useState<FilterId>('all');
  const [refreshing, setRefreshing] = useState(false);
  const listRef = useRef<FlatList<INotification>>(null);
  const { registerRefresh, unregisterRefresh } = useRefreshStore();

  // Filter tabs data
  const notificationFilters: FilterItem[] = useMemo(
    () =>
      filterConfig.map(filter => ({
        id: filter.id,
        name: t(`filters.${filter.id}`),
      })),
    [t],
  );

  const activeTopic =
    filterConfig.find(filter => filter.id === selectedFilter)?.topic ?? 'ALL';

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useNotifications(activeTopic);

  const notifications = data?.pages.flatMap(page => page.data) ?? [];

  console.log({ notifications, activeTopic });

  const headerTitle = useMemo(() => {
    if (selectedFilter === 'all') return t('header.all');
    const selected = notificationFilters.find(f => f.id === selectedFilter);
    return selected
      ? t('header.specific', { filter: selected.name })
      : t('header.all');
  }, [selectedFilter, notificationFilters, t]);

  const handleMarkAllAsRead = () => {
    console.log('Mark all as read');
  };

  const getIconForTopic = useCallback(
    (topic?: NotificationTopic | null) => {
      switch (topic) {
        case 'MARKETPLACE':
          return (
            <Storefront
              color={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'TRADE':
          return (
            <Wallet
              color={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'SYSTEM':
          return (
            <Signal
              fill={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'MARKETING':
          return (
            <Mail
              color={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'SOCIAL':
          return (
            <Users
              color={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        default:
          return (
            <Users
              color={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
      }
    },
    [theme.colors.text.muted2],
  );

  const renderNotificationItem = useCallback(
    ({ item }: { item: INotification }) => (
      <NotificationsItem
        key={item.id}
        icon={getIconForTopic(item.topic)}
        notificationName={t(`topics.${item.topic ?? 'SYSTEM'}`)}
        title={item.title}
        description={item.body}
        isDetail={true}
      />
    ),
    [getIconForTopic, t],
  );

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleRefresh = useCallback(async () => {
    // Scroll to top
    if (listRef.current) {
      listRef.current.scrollToOffset({ offset: 0, animated: true });
    }

    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  useEffect(() => {
    // Title’a basınca global refresh tetiklenebilsin diye kaydediyoruz
    registerRefresh('Notifications', handleRefresh);
    return () => {
      unregisterRefresh('Notifications');
    };
  }, [handleRefresh, registerRefresh, unregisterRefresh]);

  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text
        style={[
          styles.emptyTitle,
          {
            color: theme.colors.text.muted2,
          },
        ]}
      >
        {t('emptyTitle')}
      </Text>
      <Text
        style={[
          styles.emptySubtitle,
          {
            color: theme.colors.text.muted2,
          },
        ]}
      >
        {t('emptyDescription')}
      </Text>
    </View>
  );

  const ListFooter = () =>
    isFetchingNextPage ? (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    ) : null;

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

      {/* Generic Filter */}
      <GenericFilter
        items={notificationFilters}
        selectedId={selectedFilter}
        onSelect={(id: string) => setSelectedFilter(id as FilterId)}
        showAll={false}
        style={{
          marginHorizontal: horizontalScale(16),
          marginTop: verticalScale(12),
        }}
      />

      {/* Header Title & Mark All as Read */}
      <View style={styles.headerRow}>
        <Text
          style={[
            styles.headerTitle,
            {
              color: theme.colors.onBackground,
            },
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {headerTitle}
        </Text>

        <TouchableOpacity onPress={handleMarkAllAsRead}>
          <Text
            style={[
              styles.markAllText,
              {
                color: theme.colors.onBackground,
              },
            ]}
          >
            {t('markAll')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <FlatList
        ref={listRef}
        data={notifications}
        keyExtractor={item => item.id}
        renderItem={renderNotificationItem}
        contentContainerStyle={styles.notificationsList}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
          ) : (
            ListEmpty
          )
        }
        ListFooterComponent={ListFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
};

export default NotificationsScreen;
