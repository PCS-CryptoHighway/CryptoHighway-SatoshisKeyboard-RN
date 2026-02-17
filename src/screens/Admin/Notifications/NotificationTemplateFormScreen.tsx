import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';
import Button from '../../../components/Button';
import BackHeader from '../../../components/BackHeader';
import { apiClient } from '../../../services/apiClient';
import { useNavigation } from '@react-navigation/native';

const NotificationTemplateFormScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    key: '',
    category: 'SYSTEM',
    target: 'ALL_USERS',
    isActive: 'true',
    // Variant data (simplified for now, usually needs array)
    locale: 'en',
    title: '',
    body: '',
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const payload = {
        key: form.key,
        category: form.category,
        target: form.target,
        isActive: form.isActive === 'true',
        variants: [
          {
            locale: form.locale,
            title: form.title,
            body: form.body,
            data: {},
          },
        ],
      };

      await apiClient.post('/notifications/templates', payload); // Assuming endpoint
      Alert.alert('Success', 'Template created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to create template',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <BackHeader onPress={() => navigation.goBack()} style={{ width: 50 }} />
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          Add Template
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Input
            label="Template Key"
            value={form.key}
            onChangeText={(t: string) => setForm({ ...form, key: t })}
            theme={theme}
          />
          <Input
            label="Category"
            value={form.category}
            onChangeText={(t: string) => setForm({ ...form, category: t })}
            placeholder="SYSTEM | GAME | PROMO"
            theme={theme}
          />
          <Input
            label="Target"
            value={form.target}
            onChangeText={(t: string) => setForm({ ...form, target: t })}
            placeholder="ALL_USERS"
            theme={theme}
          />

          <Text
            style={[styles.sectionTitle, { color: theme.colors.onBackground }]}
          >
            Default Variant (EN)
          </Text>
          <Input
            label="Title"
            value={form.title}
            onChangeText={(t: string) => setForm({ ...form, title: t })}
            theme={theme}
          />
          <Input
            label="Body"
            value={form.body}
            onChangeText={(t: string) => setForm({ ...form, body: t })}
            multiline
            theme={theme}
          />

          <Button
            label="Create Template"
            onPress={handleSubmit}
            loading={loading}
            style={[{ marginTop: 20 }]}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

interface InputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
  multiline?: boolean;
  theme: any;
}

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  theme,
}: InputProps) => (
  <View style={styles.inputContainer}>
    <Text style={[styles.label, { color: theme.colors.text.muted }]}>
      {label}
    </Text>
    <TextInput
      style={[
        styles.input,
        {
          backgroundColor: theme.colors.surface,
          color: theme.colors.onBackground,
          borderColor: theme.colors.text.muted,
          height: multiline ? 100 : 50,
          textAlignVertical: multiline ? 'top' : 'center',
        },
      ]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.text.muted}
      keyboardType={keyboardType}
      multiline={multiline}
    />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: verticalScale(Platform.OS === 'android' ? 40 : 60),
    paddingBottom: verticalScale(10),
    paddingHorizontal: horizontalScale(10),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'DMSans-Bold',
    marginLeft: horizontalScale(10),
  },
  content: { padding: horizontalScale(20), paddingBottom: verticalScale(50) },
  inputContainer: { marginBottom: verticalScale(15) },
  label: {
    marginBottom: verticalScale(5),
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Medium',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: horizontalScale(15),
    fontFamily: 'DMSans-Regular',
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'DMSans-Bold',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
  },
});

export default NotificationTemplateFormScreen;
