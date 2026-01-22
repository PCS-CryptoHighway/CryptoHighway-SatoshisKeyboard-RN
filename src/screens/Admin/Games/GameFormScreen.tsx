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

const GameFormScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    provider: 'PRAGMATIC_PLAY', // Default
    providerId: '',
    category: 'SLOTS', // Default
    imageUrl: '',
    minBet: '0.1',
    maxBet: '100',
    isActive: 'true',
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const payload = {
        name: form.name,
        provider: form.provider,
        providerId: form.providerId,
        category: form.category,
        imageUrl: form.imageUrl,
        minBet: Number(form.minBet),
        maxBet: Number(form.maxBet),
        isActive: form.isActive === 'true',
      };

      await apiClient.post('/games', payload);
      Alert.alert('Success', 'Game created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to create game',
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
          Add Game
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Input
            label="Name"
            value={form.name}
            onChangeText={(t: string) => setForm({ ...form, name: t })}
            theme={theme}
          />
          <Input
            label="Provider"
            value={form.provider}
            onChangeText={(t: string) => setForm({ ...form, provider: t })}
            placeholder="PRAGMATIC_PLAY"
            theme={theme}
          />
          <Input
            label="Provider ID"
            value={form.providerId}
            onChangeText={(t: string) => setForm({ ...form, providerId: t })}
            theme={theme}
          />
          <Input
            label="Category"
            value={form.category}
            onChangeText={(t: string) => setForm({ ...form, category: t })}
            placeholder="SLOTS"
            theme={theme}
          />
          <Input
            label="Image URL"
            value={form.imageUrl}
            onChangeText={(t: string) => setForm({ ...form, imageUrl: t })}
            theme={theme}
          />

          <Input
            label="Min Bet"
            value={form.minBet}
            onChangeText={(t: string) => setForm({ ...form, minBet: t })}
            keyboardType="numeric"
            theme={theme}
          />
          <Input
            label="Max Bet"
            value={form.maxBet}
            onChangeText={(t: string) => setForm({ ...form, maxBet: t })}
            keyboardType="numeric"
            theme={theme}
          />

          <Button
            label="Create Game"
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
  theme: any;
}

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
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
          color: theme.colors.text.primary || theme.colors.onBackground,
          borderColor: theme.colors.border,
          height: 50,
        },
      ]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.text.muted}
      keyboardType={keyboardType}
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
});

export default GameFormScreen;
