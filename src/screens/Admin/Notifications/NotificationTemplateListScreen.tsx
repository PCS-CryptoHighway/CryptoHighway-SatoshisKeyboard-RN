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
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  getTemplates,
  getTemplateVariants,
} from '../../../services/admin/notificationManagement/notificationManagement.service';
import {
  AdminNotificationTemplate,
  AdminTemplateVariant,
} from '../../../services/admin/notificationManagement/notificationManagement.types';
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

const NotificationTemplateListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [templates, setTemplates] = useState<AdminNotificationTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [variants, setVariants] = useState<Record<string, AdminTemplateVariant[]>>({});

  const loadTemplates = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getTemplates();
      setTemplates(response);
      setErrorMessage(null);
    } catch (error) {
      setTemplates([]);
      setErrorMessage(resolveErrorMessage(error, 'Templates could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTemplates('initial');
    }, []),
  );

  const handleToggle = async (templateId: string) => {
    if (expandedId === templateId) {
      setExpandedId(null);
      return;
    }

    setExpandedId(templateId);

    if (!variants[templateId]) {
      try {
        const data = await getTemplateVariants(templateId);
        setVariants(prev => ({ ...prev, [templateId]: data }));
      } catch {
        // silently fail - variants section will show empty
      }
    }
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminNotificationTemplate>) => {
    const isExpanded = expandedId === item.id;
    const templateVariants = variants[item.id] ?? [];

    return (
      <View style={styles.card}>
        <Pressable onPress={() => handleToggle(item.id)} style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.key}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {item.title}
            </Text>
          </View>
          <Text style={[styles.expandIcon, { color: r('vurgu', K.cyan) }]}>
            {isExpanded ? '▼' : '▶'}
          </Text>
        </Pressable>

        <View style={styles.metricsRow}>
          <MetricChip
            label="Updated"
            value={formatAdminDateTime(item.updatedAt)}
            theme={theme}
          />
          {item.deepLink ? (
            <MetricChip label="Deep Link" value="Yes" theme={theme} />
          ) : null}
        </View>

        {isExpanded ? (
          <View style={styles.variantsSection}>
            <Text style={[styles.variantsTitle, { color: r('metin', K.white2) }]}>
              Variants ({templateVariants.length})
            </Text>
            {templateVariants.length > 0 ? (
              templateVariants.map(v => (
                <View
                  key={v.id}
                  style={[styles.variantCard, { backgroundColor: r('zemin', K.black2) }]}
                >
                  <View style={styles.variantHeader}>
                    <Text style={[styles.variantLocale, { color: r('vurgu', K.cyan) }]}>
                      {v.locale.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.variantTitle, { color: r('metin', K.white2) }]}>
                    {v.title}
                  </Text>
                  <Text style={[styles.variantBody, { color: r('metinYumusak', K.textMutedDark) }]}>
                    {v.body}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={[styles.noVariants, { color: r('soluk', K.textMutedDark) }]}>
                No variants. Base template content is used for all locales.
              </Text>
            )}

            <Pressable
              onPress={() =>
                navigation.navigate('TemplateVariantForm', { templateId: item.id })
              }
              style={[styles.addVariantButton, { borderColor: r('vurgu', K.cyan) }]}
            >
              <Text style={[styles.addVariantText, { color: r('vurgu', K.cyan) }]}>
                + Add Variant
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Templates"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Templates', body: 'Reusable notification content templates referenced by campaigns and system events.' },
          { title: 'Template Key', body: 'A unique string identifier used to reference this template programmatically.' },
          { title: 'Variants', body: 'Locale-specific overrides. Expand a template to see its variants and add new ones.' },
          { title: 'Usage', body: 'Templates can be attached to campaigns. The system automatically selects the correct variant based on user locale.' },
        ]}
      />

      <FlatList
        data={templates}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadTemplates('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Notification templates"
              description="Manage reusable notification content with multi-language support."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(templates.length)} theme={theme} />
              </View>
            </HeroCard>

            <Button
              label="Create Template"
              onPress={() => navigation.navigate('TemplateForm')}
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading templates"
                description="Templates are being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Templates unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && templates.length === 0 ? (
              <StateCard
                theme={theme}
                title="No templates yet"
                description="Create your first notification template."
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
    marginTop: verticalScale(4),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  expandIcon: {
    fontSize: moderateScale(16),
    marginTop: verticalScale(4),
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  variantsSection: {
    gap: verticalScale(8),
    borderTopWidth: 1,
    borderTopColor: r('cizgi', K.white10),
    paddingTop: verticalScale(12),
  },
  variantsTitle: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Bold',
  },
  variantCard: {
    padding: horizontalScale(12),
    borderRadius: moderateScale(12),
    gap: verticalScale(4),
  },
  variantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  variantLocale: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.3,
  },
  variantTitle: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  variantBody: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  noVariants: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
  },
  addVariantButton: {
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(10),
    alignItems: 'center',
  },
  addVariantText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default NotificationTemplateListScreen;
