import React, { useState } from 'react';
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
import { createTemplateVariant } from '../../../services/admin/notificationManagement/notificationManagement.service';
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

const LOCALE_OPTIONS = [
  { id: 'en', title: 'English', subtitle: 'en' },
  { id: 'tr', title: 'Turkish', subtitle: 'tr' },
  { id: 'de', title: 'German', subtitle: 'de' },
  { id: 'fr', title: 'French', subtitle: 'fr' },
  { id: 'es', title: 'Spanish', subtitle: 'es' },
  { id: 'pt', title: 'Portuguese', subtitle: 'pt' },
  { id: 'ar', title: 'Arabic', subtitle: 'ar' },
  { id: 'ja', title: 'Japanese', subtitle: 'ja' },
  { id: 'ko', title: 'Korean', subtitle: 'ko' },
  { id: 'zh', title: 'Chinese', subtitle: 'zh' },
];

const TemplateVariantFormScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const templateId: string = route.params?.templateId;

  const [locale, setLocale] = useState('tr');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [deepLink, setDeepLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sound, setSound] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localeModalVisible, setLocaleModalVisible] = useState(false);

  const localeLabel =
    LOCALE_OPTIONS.find(o => o.id === locale)?.title || locale;

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Title is required.');
      return;
    }
    if (!body.trim()) {
      Alert.alert('Validation Error', 'Body is required.');
      return;
    }

    try {
      setSubmitting(true);
      await createTemplateVariant(templateId, {
        locale,
        title: title.trim(),
        body: body.trim(),
        deepLink: deepLink.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        sound: sound.trim() || undefined,
      });
      Alert.alert('Success', 'Variant created.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Creation Failed',
        resolveErrorMessage(error, 'Variant could not be created.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Add Variant"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Template Variant', body: 'Add a locale-specific override for a notification template.' },
          { title: 'Locale', body: 'Select the language this variant targets. The system matches user locale to select the correct variant.' },
          { title: 'Content', body: 'Provide the translated title and body. These override the base template content for users with the selected locale.' },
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
            title="New variant"
            description="Add a localized version of the template content."
            theme={theme}
          />

          <SectionCard title="Variant Content" subtitle="Locale and translated content." theme={theme}>
            <SelectField
              label="Locale"
              value={localeLabel}
              placeholder="Select locale"
              theme={theme}
              onPress={() => setLocaleModalVisible(true)}
            />
            <InputField
              label="Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Translated title"
              theme={theme}
            />
            <InputField
              label="Body"
              value={body}
              onChangeText={setBody}
              placeholder="Translated body"
              theme={theme}
            />
            <InputField
              label="Deep Link"
              value={deepLink}
              onChangeText={setDeepLink}
              placeholder="app://screen (optional)"
              theme={theme}
            />
            <InputField
              label="Image URL"
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="https://... (optional)"
              theme={theme}
            />
            <InputField
              label="Sound"
              value={sound}
              onChangeText={setSound}
              placeholder="default (optional)"
              theme={theme}
            />
          </SectionCard>

          <Button
            label="Create Variant"
            onPress={handleSubmit}
            loading={submitting}
            style={[styles.primaryButton]}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={localeModalVisible}
        title="Select Locale"
        options={LOCALE_OPTIONS}
        selectedId={locale}
        onSelect={setLocale}
        onClose={() => setLocaleModalVisible(false)}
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

export default TemplateVariantFormScreen;
