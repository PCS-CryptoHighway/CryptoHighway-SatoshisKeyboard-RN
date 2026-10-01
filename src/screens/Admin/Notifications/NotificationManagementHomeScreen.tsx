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
  getCampaigns,
  getTemplates,
} from '../../../services/admin/notificationManagement/notificationManagement.service';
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

const NotificationManagementHomeScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ campaigns: 0, templates: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) return;

    let active = true;

    const loadSummary = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [campaigns, templates] = await Promise.all([
          getCampaigns(),
          getTemplates(),
        ]);
        if (!active) return;
        setCounts({
          campaigns: campaigns.length,
          templates: templates.length,
        });
      } catch (error) {
        if (!active) return;
        setErrorMessage(
          resolveErrorMessage(error, 'Notification summary could not be loaded.'),
        );
      } finally {
        if (active) setLoading(false);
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
        title="Notification Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Notification Management', body: 'Central hub for managing push notification campaigns, templates and delivery logs.' },
          { title: 'Campaigns', body: 'Create and execute push notification campaigns targeting specific user segments. Supports one-off and recurring campaigns.' },
          { title: 'Templates', body: 'Reusable notification content with multi-language variant support. Templates are referenced by campaigns.' },
          { title: 'Delivery Log', body: 'Track every notification delivery with status, timing and error details.' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroCard
          title="Notification Management"
          description="Create campaigns, manage templates and monitor delivery across your user base."
          theme={theme}
        >
          {loading ? (
            <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
          ) : (
            <View style={styles.metricsRow}>
              <MetricChip
                label="Campaigns"
                value={String(counts.campaigns)}
                theme={theme}
              />
              <MetricChip
                label="Templates"
                value={String(counts.templates)}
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
          title="Campaigns"
          description="Create, schedule and execute push notification campaigns."
          eyebrow="CAMPAIGNS"
          accent={r('vurgu', K.cyan)}
          theme={theme}
          onPress={() => navigation.navigate('CampaignsList')}
        />
        <ActionCard
          title="Templates"
          description="Manage reusable notification content and language variants."
          eyebrow="TEMPLATES"
          accent={r('amber', K.secondary)}
          theme={theme}
          onPress={() => navigation.navigate('TemplatesList')}
        />
        <ActionCard
          title="Delivery Log"
          description="Monitor notification delivery status and troubleshoot failures."
          eyebrow="DELIVERIES"
          accent={r('kazanc', K.success)}
          theme={theme}
          onPress={() => navigation.navigate('DeliveryLog')}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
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

export default NotificationManagementHomeScreen;
