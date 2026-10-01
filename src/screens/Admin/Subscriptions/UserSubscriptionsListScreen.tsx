import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  getAdminUserSubscriptions,
  cancelUserSubscription,
} from '../../../services/admin/subscriptionManagement/subscriptionManagement.service';
import {
  AdminUserSubscription,
  SubscriptionStatus,
} from '../../../services/admin/subscriptionManagement/subscriptionManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  formatAdminDateTime,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const getStatusColors = (status: SubscriptionStatus, r: RenkFn) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: r('vurgu', K.primaryDark, 0.2),
        textColor: r('vurgu', K.cyan),
      };
    case 'PAST_DUE':
    case 'GRACE_PERIOD':
      return {
        backgroundColor: r('amber', K.h3D2E00, 0.2),
        textColor: r('amber', K.hFFB800),
      };
    case 'CANCELED':
      return {
        backgroundColor: r('zarar', K.errorOpacity, 0.4),
        textColor: r('zarar', K.error),
      };
    case 'EXPIRED':
    default:
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('soluk', K.textMutedDark),
      };
  }
};

const UserSubscriptionsListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [subscriptions, setSubscriptions] = useState<AdminUserSubscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadSubscriptions = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getAdminUserSubscriptions();
      setSubscriptions(response);
      setErrorMessage(null);
    } catch (error) {
      setSubscriptions([]);
      setErrorMessage(
        resolveErrorMessage(error, 'User subscriptions could not be loaded.'),
      );
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSubscriptions('initial');
    }, []),
  );

  const handleCancel = (sub: AdminUserSubscription) => {
    const username = sub.user?.username || sub.userId;
    Alert.alert(
      'Cancel Subscription',
      `${username}'s subscription will be cancelled. This will remove their assigned role.`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel Subscription',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelUserSubscription(sub.id);
              await loadSubscriptions('refresh');
            } catch (error) {
              Alert.alert(
                'Cancel Failed',
                resolveErrorMessage(error, 'Subscription could not be cancelled.'),
              );
            }
          },
        },
      ],
    );
  };

  const activeCount = subscriptions.filter(s => s.status === 'ACTIVE').length;

  const renderItem = ({ item }: ListRenderItemInfo<AdminUserSubscription>) => {
    const statusColors = getStatusColors(item.status, r);
    const isCancellable = item.status === 'ACTIVE' || item.status === 'PAST_DUE' || item.status === 'GRACE_PERIOD';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.user?.username || item.userId}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {item.subscriptionPlan?.name || item.subscriptionPlanId}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColors.textColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <MetricChip label="Platform" value={item.platform} theme={theme} />
          <MetricChip
            label="Auto-Renew"
            value={item.isAutoRenewing ? 'Yes' : 'No'}
            theme={theme}
          />
          <MetricChip
            label="Starts"
            value={formatAdminDateTime(item.startsAt)}
            theme={theme}
          />
          <MetricChip
            label="Expires"
            value={item.expiresAt ? formatAdminDateTime(item.expiresAt) : 'Lifetime'}
            theme={theme}
          />
        </View>

        {item.user?.email ? (
          <Text
            style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}
            numberOfLines={1}
          >
            {item.user.email}
          </Text>
        ) : null}

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('UserSubscriptionForm', {
                mode: 'edit',
                userSubscriptionId: item.id,
              })
            }
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>
              Edit
            </Text>
          </Pressable>
          {isCancellable ? (
            <Pressable
              onPress={() => handleCancel(item)}
              style={[styles.actionButton, { borderColor: r('zarar', K.errorOpacity, 0.4) }]}
            >
              <Text style={[styles.actionText, { color: r('zarar', K.error) }]}>
                Cancel
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="User Subscriptions"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'User Subscriptions', body: 'View all user subscriptions across the platform with their current status.' },
          { title: 'Status Colors', body: 'Active (green), Past Due/Grace Period (orange), Canceled (red), Expired (gray).' },
          { title: 'Cancel', body: 'Cancelling a subscription sets it to CANCELED status and removes the assigned role from the user immediately.' },
          { title: 'Assign', body: 'Use "Assign Subscription" to manually grant a subscription to a user, useful for promotions or support.' },
        ]}
      />

      <FlatList
        data={subscriptions}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadSubscriptions('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="User subscriptions"
              description="Assign new subscriptions or manage existing ones for platform users."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip
                  label="Total"
                  value={String(subscriptions.length)}
                  theme={theme}
                />
                <MetricChip
                  label="Active"
                  value={String(activeCount)}
                  theme={theme}
                />
              </View>
            </HeroCard>

            <Button
              label="Assign Subscription"
              onPress={() =>
                navigation.navigate('UserSubscriptionForm', { mode: 'create' })
              }
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading subscriptions"
                description="User subscription records are being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Subscriptions unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && subscriptions.length === 0 ? (
              <StateCard
                theme={theme}
                title="No subscriptions yet"
                description="Assign the first subscription to a user to get started."
              />
            ) : null}
          </View>
        }
        ListFooterComponent={<View style={styles.footerSpacing} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  listContent: { paddingBottom: verticalScale(32) },
  content: {
    paddingHorizontal: horizontalScale(20),
    gap: verticalScale(16),
  },
  heroMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
  card: {
    marginHorizontal: horizontalScale(20),
    marginTop: verticalScale(14),
    padding: horizontalScale(18),
    borderRadius: moderateScale(22),
    backgroundColor: r('kart', K.cardBg),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    gap: verticalScale(12),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: horizontalScale(12),
  },
  cardCopy: { flex: 1 },
  cardTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
  },
  cardSubtitle: {
    marginTop: verticalScale(6),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  metaText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  statusText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: r('girdi', K.surface2),
  },
  actionText: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Bold',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default UserSubscriptionsListScreen;
