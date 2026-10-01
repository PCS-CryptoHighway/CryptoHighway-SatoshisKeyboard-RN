import React, { useCallback, useState } from 'react';
import {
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
import { getSubscriptionPlans } from '../../../services/admin/subscriptionManagement/subscriptionManagement.service';
import { AdminSubscriptionPlan } from '../../../services/admin/subscriptionManagement/subscriptionManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const getDurationColors = (duration: string, r: RenkFn) => {
  if (duration === 'LIFETIME') {
    return {
      backgroundColor: r('vurgu', K.primaryDark, 0.2),
      textColor: r('vurgu', K.cyan),
    };
  }

  return {
    backgroundColor: r('girdi', K.white10),
    textColor: r('soluk', K.textMutedDark),
  };
};

const SubscriptionPlansListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [plans, setPlans] = useState<AdminSubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPlans = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getSubscriptionPlans();
      setPlans(response);
      setErrorMessage(null);
    } catch (error) {
      setPlans([]);
      setErrorMessage(resolveErrorMessage(error, 'Subscription plans could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPlans('initial');
    }, []),
  );

  const renderItem = ({ item }: ListRenderItemInfo<AdminSubscriptionPlan>) => {
    const durationColors = getDurationColors(item.duration, r);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.name}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: durationColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: durationColors.textColor }]}>
              {item.duration}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <MetricChip label="Tier" value={String(item.tierLevel)} theme={theme} />
          <MetricChip
            label="Store Product"
            value={item.storeProductId ? 'Linked' : 'None'}
            theme={theme}
          />
          <MetricChip
            label="Google"
            value={item.googleProductId || 'N/A'}
            theme={theme}
          />
          <MetricChip
            label="Apple"
            value={item.appleProductId || 'N/A'}
            theme={theme}
          />
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('SubscriptionPlanForm', {
                mode: 'edit',
                subscriptionPlanId: item.id,
              })
            }
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>
              View
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Subscription Plans"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Subscription Plans', body: 'List of all subscription plan definitions. Each plan links a store product to a user role.' },
          { title: 'Duration', body: 'Plans can be Monthly (auto-renewed) or Lifetime (one-time purchase, never expires).' },
          { title: 'Tier Level', body: 'Higher tier levels indicate premium plans. Used for feature gating and prioritization.' },
          { title: 'Note', body: 'Plan editing is not supported. To change a plan, create a new one and deactivate the old store product.' },
        ]}
      />

      <FlatList
        data={plans}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadPlans('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Plan catalog"
              description="Subscription plan definitions that link store products to user roles."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(plans.length)} theme={theme} />
                <MetricChip
                  label="Lifetime"
                  value={String(plans.filter(p => p.duration === 'LIFETIME').length)}
                  theme={theme}
                />
                <MetricChip
                  label="Monthly"
                  value={String(plans.filter(p => p.duration === 'MONTHLY').length)}
                  theme={theme}
                />
              </View>
            </HeroCard>

            <Button
              label="Create Plan"
              onPress={() =>
                navigation.navigate('SubscriptionPlanForm', { mode: 'create' })
              }
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading plans"
                description="Subscription plan records are being fetched from the backend."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Plan list unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && plans.length === 0 ? (
              <StateCard
                theme={theme}
                title="No plans yet"
                description="Create the first subscription plan to start offering subscriptions."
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
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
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

export default SubscriptionPlansListScreen;
