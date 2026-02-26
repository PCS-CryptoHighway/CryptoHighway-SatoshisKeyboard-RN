import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from 'react-native';
import React, { useState, useMemo, useCallback } from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import BackHeader from '../../../components/BackHeader';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import GenericFilter, { FilterItem } from './GenericFilter';
import NotificationsItem from '../ProfileScreen/NotificationsItem';
import Users from '../../../assets/icons/Users.svg';
import Storefront from '../../../assets/icons/Storefront.svg';
import styles from './styles';
import {
  useNotifications,
  useMarkAllAsRead,
} from '../../../hook/notification.hook';
import {
  INotification,
  NotificationTopic,
} from '../../../services/notification/notification.types';
import Wallet from '../../../assets/icons/Wallet.svg';
import Signal from '../../../assets/icons/signal.svg';
import Mail from '../../../assets/icons/email.svg';
import { useTranslation } from 'react-i18next';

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
  const { mutate: markAll } = useMarkAllAsRead();

  React.useEffect(() => {
    markAll();
    // Intentionally empty dependency array to run only on mount
  }, [markAll]);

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

  const notifications = useMemo(
    () => data?.pages.flatMap(page => page.data) ?? [],
    [data],
  );

  const headerTitle = useMemo(() => {
    if (selectedFilter === 'all') return t('header.all');
    const selected = notificationFilters.find(f => f.id === selectedFilter);
    return selected
      ? t('header.specific', { filter: selected.name })
      : t('header.all');
  }, [selectedFilter, notificationFilters, t]);

  const getIconForTopic = useCallback(
    (topic?: NotificationTopic | null) => {
      const iconProps = {
        color: theme.colors.text.muted2,
        width: horizontalScale(20),
        height: horizontalScale(20),
      };

      switch (topic) {
        case 'MARKETPLACE':
          return <Storefront {...iconProps} />;
        case 'TRADE':
          return <Wallet {...iconProps} />;
        case 'SYSTEM':
          return (
            <Signal
              fill={theme.colors.text.muted2}
              width={horizontalScale(20)}
              height={horizontalScale(20)}
            />
          );
        case 'MARKETING':
          return <Mail {...iconProps} />;
        case 'SOCIAL':
          return <Users {...iconProps} />;
        default:
          return <Users {...iconProps} />;
      }
    },
    [theme.colors.text.muted2],
  );

  const renderNotificationItem = useCallback(
    ({ item }: { item: INotification }) => (
      <NotificationsItem
        icon={getIconForTopic(item.topic)}
        notificationName={t(`topics.${item.topic ?? 'SYSTEM'}`)}
        title={item.title}
        description={item.body}
        isDetail={true}
        isUnread={!item.openedAt} // Assuming null means unread
      />
    ),
    [getIconForTopic, t],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const ListEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyTitle, { color: theme.colors.text.muted2 }]}>
          {t('emptyTitle')}
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: theme.colors.text.muted2 }]}
        >
          {t('emptyDescription')}
        </Text>
      </View>
    ),
    [theme.colors.text.muted2, t],
  );

  const listHeader = useMemo(
    () => (
      <NotificationHeaderComponent
        notificationFilters={notificationFilters}
        selectedFilter={selectedFilter}
        setSelectedFilter={setSelectedFilter}
        headerTitle={headerTitle}
      />
    ),
    [selectedFilter, notificationFilters, headerTitle],
  );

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

      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        renderItem={renderNotificationItem}
        contentContainerStyle={styles.notificationsList}
        showsVerticalScrollIndicator={false}
        onEndReached={() =>
          hasNextPage && !isFetchingNextPage && fetchNextPage()
        }
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
          ) : (
            <ListEmpty />
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
            </View>
          ) : null
        }
        ListHeaderComponent={listHeader}
      />
    </View>
  );
};

export default NotificationsScreen;

const NotificationHeaderComponent = ({
  notificationFilters,
  selectedFilter,
  setSelectedFilter,
  headerTitle,
}: {
  notificationFilters: FilterItem[];
  selectedFilter: FilterId;
  setSelectedFilter: (id: FilterId) => void;
  headerTitle: string;
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <>
      <GenericFilter
        items={notificationFilters}
        selectedId={selectedFilter}
        onSelect={(id: string) => setSelectedFilter(id as FilterId)}
        showAll={false}
      />

      <View>
        <View style={styles.headerRow}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.onBackground }]}
            numberOfLines={1}
          >
            {headerTitle}
          </Text>
          <TouchableOpacity onPress={() => {}}>
            <Text
              style={[styles.markAllText, { color: theme.colors.onBackground }]}
            >
              {t('markAll')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};
