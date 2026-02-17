import React, { useState, useEffect } from 'react';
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

const ItemFormScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
    rarity: 'COMMON',
    type: 'CONSUMABLE',
    effectValue: '0',
    maxStackSize: '1',
    isTradeable: 'true',
    gameId: '', // Optional
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const payload = {
        name: form.name,
        description: form.description,
        imageUrl: form.imageUrl,
        rarity: form.rarity,
        type: form.type,
        effectValue: Number(form.effectValue),
        maxStackSize: Number(form.maxStackSize),
        isTradeable: form.isTradeable === 'true',
        gameId: form.gameId || undefined,
      };

      await apiClient.post('/items', payload);
      Alert.alert('Success', 'Item created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to create item',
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
          Add Item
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
            label="Description"
            value={form.description}
            onChangeText={(t: string) => setForm({ ...form, description: t })}
            multiline
            theme={theme}
          />
          <Input
            label="Image URL"
            value={form.imageUrl}
            onChangeText={(t: string) => setForm({ ...form, imageUrl: t })}
            theme={theme}
          />

          <Input
            label="Rarity"
            value={form.rarity}
            onChangeText={(t: string) => setForm({ ...form, rarity: t })}
            placeholder="COMMON | RARE | LEGENDARY"
            theme={theme}
          />
          <Input
            label="Type"
            value={form.type}
            onChangeText={(t: string) => setForm({ ...form, type: t })}
            placeholder="CONSUMABLE | EQUIPMENT"
            theme={theme}
          />

          <Input
            label="Effect Value"
            value={form.effectValue}
            onChangeText={(t: string) => setForm({ ...form, effectValue: t })}
            keyboardType="numeric"
            theme={theme}
          />
          <Input
            label="Max Stack"
            value={form.maxStackSize}
            onChangeText={(t: string) => setForm({ ...form, maxStackSize: t })}
            keyboardType="numeric"
            theme={theme}
          />

          <Input
            label="Game ID (Optional)"
            value={form.gameId}
            onChangeText={(t: string) => setForm({ ...form, gameId: t })}
            theme={theme}
          />

          <Button
            label="Create Item"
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
          color: theme.colors.text.primary || theme.colors.onBackground,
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
});

export default ItemFormScreen;
