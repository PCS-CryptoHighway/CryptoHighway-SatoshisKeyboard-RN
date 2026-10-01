import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  getSubscriptionPlans,
  getAdminUserSubscriptions,
} from '../../../services/admin/subscriptionManagement/subscriptionManagement.service';
import {
  AdminHeader,
  ActionCard,
  HeroCard,
  MetricChip,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  verticalScale,
} from '../../../utils/metrics';

const SubscriptionManagementHomeScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ plans: 0, subscriptions: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    let active = true;

    const loadSummary = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [plans, subscriptions] = await Promise.all([
          getSubscriptionPlans(),
          getAdminUserSubscriptions(),
        ]);
        if (!active) {
          return;
        }
        setCounts({
          plans: plans.length,
          subscriptions: subscriptions.length,
        });
      } catch (error) {
        if (!active) {
          return;
        }
        setErrorMessage(
          resolveErrorMessage(error, 'Subscription summary could not be loaded.'),
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSummary();

    return () => {
      active = false;
    };
  }, [isFocused]);

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Subscription Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Subscription Management', body: 'Manage subscription plans and user subscriptions. Plans define what users get, and user subscriptions track who has what.' },
          { title: 'Plans', body: 'Subscription plans link store products to user roles. When a user subscribes, they receive the assigned role automatically.' },
          { title: 'User Subscriptions', body: 'View, assign, update, or cancel user subscriptions manually. Useful for support cases and promotional grants.' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroCard
          title="Subscription Management"
          description="Manage subscription plans and control user subscriptions from one admin flow."
          theme={theme}
        >
          {loading ? (
            <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
          ) : (
            <View style={styles.metricsRow}>
              <MetricChip
                label="Plans"
                value={String(counts.plans)}
                theme={theme}
              />
              <MetricChip
                label="Subscriptions"
                value={String(counts.subscriptions)}
                theme={theme}
              />
            </View>
          )}
          {errorMessage ? (
            <Text style={[styles.errorText, { color: r('zarar', K.error) }]}>
              {errorMessage}
            </Text>
          ) : null}
        </HeroCard>

        <ActionCard
          title="Subscription Plans"
          description="Create and review subscription plan definitions linked to store products and roles."
          eyebrow="PLANS"
          accent={r('vurgu', K.cyan)}
          theme={theme}
          onPress={() => navigation.navigate('SubscriptionPlansList')}
        />
        <ActionCard
          title="User Subscriptions"
          description="Assign, update and cancel user subscriptions manually."
          eyebrow="SUBSCRIPTIONS"
          accent={r('amber', K.secondary)}
          theme={theme}
          onPress={() => navigation.navigate('UserSubscriptionsList')}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  errorText: {
    fontFamily: 'Inter-SemiBold',
    marginTop: verticalScale(12),
  },
  metricsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    flexWrap: 'wrap',
  },
});

export default SubscriptionManagementHomeScreen;
