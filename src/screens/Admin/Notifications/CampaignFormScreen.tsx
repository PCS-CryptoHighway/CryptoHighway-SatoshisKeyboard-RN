import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  createCampaign,
  getCampaignById,
  getTemplates,
  updateCampaign,
} from '../../../services/admin/notificationManagement/notificationManagement.service';
import {
  AdminNotificationTemplate,
  CampaignType,
  NotificationTopic,
} from '../../../services/admin/notificationManagement/notificationManagement.types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  SelectField,
  SelectionModal,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useFocusEffect } from '@react-navigation/native';

const TYPE_OPTIONS = [
  { id: 'ONE_OFF', title: 'One-Off', subtitle: 'Send once.' },
  { id: 'RECURRING', title: 'Recurring', subtitle: 'Repeat on CRON schedule.' },
];

const STATUS_OPTIONS = [
  { id: 'DRAFT', title: 'Draft', subtitle: 'Save without scheduling.' },
  { id: 'SCHEDULED', title: 'Scheduled', subtitle: 'Ready to be executed.' },
];

const TOPIC_OPTIONS: { id: NotificationTopic; title: string; subtitle: string }[] = [
  { id: 'SYSTEM', title: 'System', subtitle: 'System notifications.' },
  { id: 'MARKETPLACE', title: 'Marketplace', subtitle: 'Marketplace updates.' },
  { id: 'TRADE', title: 'Trade', subtitle: 'Trade notifications.' },
  { id: 'MARKETING', title: 'Marketing', subtitle: 'Marketing campaigns.' },
  { id: 'SOCIAL', title: 'Social', subtitle: 'Social interactions.' },
  { id: 'FRIEND_ADDED', title: 'Friend Added', subtitle: 'Friend requests.' },
];

const CampaignFormScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const isEdit = route.params?.mode === 'edit';
  const campaignId: string | undefined = route.params?.campaignId;

  const [name, setName] = useState('');
  const [type, setType] = useState<CampaignType>('ONE_OFF');
  const [status, setStatus] = useState<'DRAFT' | 'SCHEDULED'>('SCHEDULED');
  const [cron, setCron] = useState('');
  const [tz, setTz] = useState('UTC');
  const [titleOverride, setTitleOverride] = useState('');
  const [bodyOverride, setBodyOverride] = useState('');
  const [deepLink, setDeepLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<NotificationTopic>('MARKETING');
  const [templateId, setTemplateId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [typeModalVisible, setTypeModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [topicModalVisible, setTopicModalVisible] = useState(false);
  const [templateModalVisible, setTemplateModalVisible] = useState(false);

  const [templates, setTemplates] = useState<AdminNotificationTemplate[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        try {
          setLoadingData(true);
          const [templatesList, campaignData] = await Promise.all([
            getTemplates(),
            isEdit && campaignId ? getCampaignById(campaignId) : Promise.resolve(null),
          ]);

          if (!active) return;
          setTemplates(templatesList);

          if (campaignData) {
            setName(campaignData.name);
            setType(campaignData.type);
            setStatus(
              campaignData.status === 'DRAFT' || campaignData.status === 'SCHEDULED'
                ? campaignData.status
                : 'SCHEDULED',
            );
            setCron(campaignData.cron ?? '');
            setTz(campaignData.tz || 'UTC');
            setTitleOverride(campaignData.titleOverride ?? '');
            setBodyOverride(campaignData.bodyOverride ?? '');
            setDeepLink(campaignData.deepLink ?? '');
            setImageUrl(campaignData.imageUrl ?? '');
            setTemplateId(campaignData.templateId ?? '');
            if (campaignData.includeTopics.length > 0) {
              setSelectedTopic(campaignData.includeTopics[0]);
            }
          }
        } catch (error) {
          if (!active) return;
          Alert.alert('Error', resolveErrorMessage(error, 'Could not load data.'));
        } finally {
          if (active) setLoadingData(false);
        }
      };

      load();
      return () => { active = false; };
    }, [isEdit, campaignId]),
  );

  const typeLabel = useMemo(
    () => TYPE_OPTIONS.find(o => o.id === type)?.title || 'Select type',
    [type],
  );

  const statusLabel = useMemo(
    () => STATUS_OPTIONS.find(o => o.id === status)?.title || 'Select status',
    [status],
  );

  const topicLabel = useMemo(
    () => TOPIC_OPTIONS.find(o => o.id === selectedTopic)?.title || 'Select topic',
    [selectedTopic],
  );

  const templateLabel = useMemo(() => {
    if (!templateId) return 'None (use overrides)';
    const t = templates.find(tpl => tpl.id === templateId);
    return t ? `${t.key} - ${t.title}` : templateId;
  }, [templateId, templates]);

  const templateOptions = useMemo(
    () => [
      { id: '', title: 'None', subtitle: 'Use title/body overrides instead.' },
      ...templates.map(t => ({
        id: t.id,
        title: t.key,
        subtitle: t.title,
      })),
    ],
    [templates],
  );

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Campaign name is required.');
      return;
    }

    if (!titleOverride.trim() && !templateId) {
      Alert.alert('Validation Error', 'Either a template or title override is required.');
      return;
    }

    if (type === 'RECURRING' && !cron.trim()) {
      Alert.alert('Validation Error', 'CRON expression is required for recurring campaigns.');
      return;
    }

    try {
      setSubmitting(true);

      if (isEdit && campaignId) {
        await updateCampaign(campaignId, {
          name: name.trim(),
          type,
          status,
          cron: type === 'RECURRING' ? cron.trim() : undefined,
          tz: tz.trim() || 'UTC',
        });
        Alert.alert('Success', 'Campaign updated.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await createCampaign({
          name: name.trim(),
          type,
          status,
          cron: type === 'RECURRING' ? cron.trim() : undefined,
          tz: tz.trim() || 'UTC',
          includeTopics: [selectedTopic],
          templateId: templateId || undefined,
          titleOverride: titleOverride.trim() || undefined,
          bodyOverride: bodyOverride.trim() || undefined,
          deepLink: deepLink.trim() || undefined,
          imageUrl: imageUrl.trim() || undefined,
        });
        Alert.alert('Success', 'Campaign created.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      Alert.alert(
        isEdit ? 'Update Failed' : 'Creation Failed',
        resolveErrorMessage(error, 'Operation could not be completed.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
        <AdminHeader
          title={isEdit ? 'Edit Campaign' : 'Create Campaign'}
          onBack={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'Edit Campaign' : 'Create Campaign'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Campaign Form', body: 'Create or edit a push notification campaign to reach your users.' },
          { title: 'Type', body: 'ONE_OFF sends once when executed. RECURRING repeats based on a CRON schedule and timezone.' },
          { title: 'Template vs Overrides', body: 'You can reference a template for content, or provide title/body overrides directly. Overrides take precedence.' },
          { title: 'Topic', body: 'Select which notification topic this campaign targets. Users who opted out of a topic will not receive it.' },
          { title: 'Deep Link', body: 'Optional deep link URL that opens a specific screen when the user taps the notification.' },
        ]}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <HeroCard
            title={isEdit ? 'Edit campaign' : 'New campaign'}
            description={
              isEdit
                ? 'Update campaign settings. Only name, type, status, cron and timezone can be edited.'
                : 'Configure the campaign details below and create it.'
            }
            theme={theme}
          />

          <SectionCard title="Campaign Details" subtitle="Name, type and scheduling." theme={theme}>
            <InputField
              label="Campaign Name"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Weekly promo blast"
              theme={theme}
            />
            <SelectField
              label="Type"
              value={typeLabel}
              placeholder="Select type"
              theme={theme}
              onPress={() => setTypeModalVisible(true)}
            />
            <SelectField
              label="Status"
              value={statusLabel}
              placeholder="Select status"
              theme={theme}
              onPress={() => setStatusModalVisible(true)}
            />
            {type === 'RECURRING' ? (
              <>
                <InputField
                  label="CRON Expression"
                  value={cron}
                  onChangeText={setCron}
                  placeholder="0 9 * * 1"
                  theme={theme}
                />
                <InputField
                  label="Timezone"
                  value={tz}
                  onChangeText={setTz}
                  placeholder="UTC"
                  theme={theme}
                />
              </>
            ) : null}
          </SectionCard>

          {!isEdit ? (
            <>
              <SectionCard title="Content" subtitle="Template or inline content." theme={theme}>
                <SelectField
                  label="Template"
                  value={templateLabel}
                  placeholder="Select template"
                  theme={theme}
                  onPress={() => setTemplateModalVisible(true)}
                />
                <InputField
                  label="Title Override"
                  value={titleOverride}
                  onChangeText={setTitleOverride}
                  placeholder="Notification title"
                  theme={theme}
                />
                <InputField
                  label="Body Override"
                  value={bodyOverride}
                  onChangeText={setBodyOverride}
                  placeholder="Notification body"
                  theme={theme}
                />
                <InputField
                  label="Deep Link"
                  value={deepLink}
                  onChangeText={setDeepLink}
                  placeholder="app://screen"
                  theme={theme}
                />
                <InputField
                  label="Image URL"
                  value={imageUrl}
                  onChangeText={setImageUrl}
                  placeholder="https://..."
                  theme={theme}
                />
              </SectionCard>

              <SectionCard title="Audience" subtitle="Target topic." theme={theme}>
                <SelectField
                  label="Include Topic"
                  value={topicLabel}
                  placeholder="Select topic"
                  theme={theme}
                  onPress={() => setTopicModalVisible(true)}
                />
              </SectionCard>
            </>
          ) : null}

          <Button
            label={isEdit ? 'Update Campaign' : 'Create Campaign'}
            onPress={handleSubmit}
            loading={submitting}
            style={[styles.primaryButton]}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={typeModalVisible}
        title="Select Type"
        options={TYPE_OPTIONS}
        selectedId={type}
        onSelect={v => setType(v as CampaignType)}
        onClose={() => setTypeModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={statusModalVisible}
        title="Select Status"
        options={STATUS_OPTIONS}
        selectedId={status}
        onSelect={v => setStatus(v as 'DRAFT' | 'SCHEDULED')}
        onClose={() => setStatusModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={topicModalVisible}
        title="Select Topic"
        options={TOPIC_OPTIONS}
        selectedId={selectedTopic}
        onSelect={v => setSelectedTopic(v as NotificationTopic)}
        onClose={() => setTopicModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={templateModalVisible}
        title="Select Template"
        options={templateOptions}
        selectedId={templateId}
        onSelect={setTemplateId}
        onClose={() => setTemplateModalVisible(false)}
        theme={theme}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(32),
    gap: verticalScale(16),
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
}));

export default CampaignFormScreen;
