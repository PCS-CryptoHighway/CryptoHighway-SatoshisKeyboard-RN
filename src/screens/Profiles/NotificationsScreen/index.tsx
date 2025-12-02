import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import React, { useState, useMemo } from 'react';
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

const NotificationsScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Filter tabs data
  const notificationFilters: FilterItem[] = [
    { id: 'marketplace', name: 'MarketPlace' },
    { id: 'trade', name: 'Trade' },
    { id: 'social', name: 'Social' },
    { id: 'system', name: 'System' },
    { id: 'marketing', name: 'Marketing' },
  ];

  // Mock data - Replace with real hook
  const isLoading = false;
  const notifications = [
    {
      id: '1',
      type: 'social',
      title: 'Friend Request',
      body: '@johndoe wants to be your friend',
    },
    {
      id: '2',
      type: 'marketplace',
      title: 'Item Sold',
      body: 'Your item has been sold for 5000 USD',
    },
    {
      id: '3',
      type: 'system',
      title: 'System Update',
      body: 'New features are now available',
    },
  ];

  // Header title based on selected filter
  const headerTitle = useMemo(() => {
    if (selectedFilter === 'all') return 'All Notifications';
    const selected = notificationFilters.find(f => f.id === selectedFilter);
    return selected ? `${selected.name} Notifications` : 'Notifications';
  }, [selectedFilter, notificationFilters]);

  // Filter notifications based on selected filter
  const filteredNotifications = useMemo(() => {
    if (selectedFilter === 'all') return notifications;
    return notifications.filter(n => n.type === selectedFilter);
  }, [selectedFilter, notifications]);

  const handleMarkAllAsRead = () => {
    console.log('Mark all as read');
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'marketplace':
        return (
          <Storefront
            color={theme.colors.text.muted2}
            width={horizontalScale(20)}
            height={horizontalScale(20)}
          />
        );
      case 'social':
      default:
        return (
          <Users
            color={theme.colors.text.muted2}
            width={horizontalScale(20)}
            height={horizontalScale(20)}
          />
        );
    }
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

      {/* Generic Filter */}
      <GenericFilter
        items={notificationFilters}
        selectedId={selectedFilter}
        onSelect={setSelectedFilter}
        showAll={true}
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
            Mark all as read
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : filteredNotifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text
            style={[
              styles.emptyTitle,
              {
                color: theme.colors.text.muted2,
              },
            ]}
          >
            No notifications yet
          </Text>
          <Text
            style={[
              styles.emptySubtitle,
              {
                color: theme.colors.text.muted2,
              },
            ]}
          >
            You will see notifications here when there are any
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.notificationsList}
          showsVerticalScrollIndicator={false}
        >
          {filteredNotifications.map(notification => (
            <NotificationsItem
              key={notification.id}
              icon={getIconForType(notification.type)}
              notificationName={
                notification.type.charAt(0).toUpperCase() +
                notification.type.slice(1)
              }
              title={notification.title}
              description={notification.body}
              isDetail={true}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default NotificationsScreen;
