import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { createTemplate } from '../../../services/admin/notificationManagement/notificationManagement.service';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const NotificationTemplateFormScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();

  const [key, setKey] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [deepLink, setDeepLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sound, setSound] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!key.trim()) {
      Alert.alert('Validation Error', 'Template key is required.');
      return;
    }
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
      await createTemplate({
        key: key.trim(),
        title: title.trim(),
        body: body.trim(),
        deepLink: deepLink.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        sound: sound.trim() || undefined,
      });
      Alert.alert('Success', 'Template created.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Creation Failed',
        resolveErrorMessage(error, 'Template could not be created.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Create Template"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Template Form', body: 'Create a reusable notification template with default content.' },
          { title: 'Template Key', body: 'A unique identifier used to reference this template in campaigns and code. Use lowercase with underscores (e.g. welcome_push).' },
          { title: 'Content', body: 'Title and body define the default notification content. You can add locale-specific variants after creation.' },
          { title: 'Deep Link', body: 'Optional URL that opens a specific screen when the user taps the notification.' },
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
            title="New template"
            description="Create a reusable notification template. Add locale variants after creation."
            theme={theme}
          />

          <SectionCard title="Template Identity" subtitle="Key and base content." theme={theme}>
            <InputField
              label="Key"
              value={key}
              onChangeText={setKey}
              placeholder="e.g. welcome_push"
              theme={theme}
            />
            <InputField
              label="Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Notification title"
              theme={theme}
            />
            <InputField
              label="Body"
              value={body}
              onChangeText={setBody}
              placeholder="Notification body text"
              theme={theme}
            />
          </SectionCard>

          <SectionCard title="Optional Fields" subtitle="Deep link, image and sound." theme={theme}>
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
            <InputField
              label="Sound"
              value={sound}
              onChangeText={setSound}
              placeholder="default"
              theme={theme}
            />
          </SectionCard>

          <Button
            label="Create Template"
            onPress={handleSubmit}
            loading={submitting}
            style={[styles.primaryButton]}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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

export default NotificationTemplateFormScreen;
