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
  TouchableOpacity,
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

const CreateSignalScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    truePositionLabel: '',
    currentMarket: '',
    marketTrend: 'BULL_MARKET',
    trendValue: '57',
    mediumTermProbability: 'UP',
    mtpiValue: '61',
    longTermProbability: 'UP',
    ltpiValue: '100',
    description: '',
    assets: [{ symbol: 'BTC', percentage: '100' }],
  });

  const handleAddAsset = () => {
    setForm(prev => ({
      ...prev,
      assets: [...prev.assets, { symbol: '', percentage: '' }],
    }));
  };

  const handleRemoveAsset = (index: number) => {
    setForm(prev => ({
      ...prev,
      assets: prev.assets.filter((_, i) => i !== index),
    }));
  };

  const handleAssetChange = (
    index: number,
    key: 'symbol' | 'percentage',
    value: string,
  ) => {
    setForm(prev => {
      const newAssets = [...prev.assets];
      newAssets[index] = { ...newAssets[index], [key]: value };
      return { ...prev, assets: newAssets };
    });
  };

  const calculateTotalPercentage = () => {
    return form.assets.reduce(
      (sum, asset) => sum + (Number(asset.percentage) || 0),
      0,
    );
  };

  const validateForm = (): string | null => {
    // Validate MTPI value (-1 to 1)
    const mtpiNum = Number(form.mtpiValue);
    if (isNaN(mtpiNum) || mtpiNum < -1 || mtpiNum > 1) {
      return 'MTPI Value must be between -1 and 1 (e.g., 0.54, -0.54)';
    }

    // Validate LTPI value (-1 to 1)
    const ltpiNum = Number(form.ltpiValue);
    if (isNaN(ltpiNum) || ltpiNum < -1 || ltpiNum > 1) {
      return 'LTPI Value must be between -1 and 1 (e.g., 0.54, -0.54)';
    }

    // Validate required fields
    if (!form.currentMarket?.trim()) {
      return 'Current Market is required';
    }

    // Validate assets
    if (form.assets.length === 0) {
      return 'At least one asset is required';
    }

    for (const asset of form.assets) {
      if (!asset.symbol?.trim()) {
        return 'All assets must have a symbol';
      }
      const percentage = Number(asset.percentage);
      if (isNaN(percentage) || percentage < 0 || percentage > 100) {
        return 'Asset percentages must be between 0 and 100';
      }
    }

    // Validate total percentage
    const totalPercentage = calculateTotalPercentage();
    if (Math.abs(totalPercentage - 100) > 0.1) {
      return `Total percentage must be 100%. Current: ${totalPercentage}%`;
    }

    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setLoading(true);
      const payload = {
        truePositionLabel: form.truePositionLabel,
        currentMarket: form.currentMarket,
        marketTrend: form.marketTrend,
        trendValue: Number(form.trendValue),
        mediumTermProbability: form.mediumTermProbability,
        mtpiValue: Number(form.mtpiValue),
        longTermProbability: form.longTermProbability,
        ltpiValue: Number(form.ltpiValue),
        description: form.description,
        assets: form.assets.map(a => ({
          symbol: a.symbol.toUpperCase(),
          percentage: Number(a.percentage),
        })),
      };

      await apiClient.post('/signals', payload);
      Alert.alert('Success', 'Signal created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to create signal',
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
          Create Signal
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Input
            label="True Position Label (Optional)"
            value={form.truePositionLabel}
            onChangeText={(t: string) =>
              setForm({ ...form, truePositionLabel: t })
            }
            placeholder="e.g. LONG_TERM_HOLD"
            theme={theme}
          />
          <Input
            label="Current Market"
            value={form.currentMarket}
            onChangeText={(t: string) => setForm({ ...form, currentMarket: t })}
            placeholder="e.g. BTC/USDT"
            theme={theme}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Input
                label="Market Trend"
                value={form.marketTrend}
                onChangeText={(t: string) =>
                  setForm({ ...form, marketTrend: t })
                }
                placeholder="BULL_MARKET"
                theme={theme}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Trend Value"
                value={form.trendValue}
                onChangeText={(t: string) =>
                  setForm({ ...form, trendValue: t })
                }
                keyboardType="numeric"
                theme={theme}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Input
                label="Medium Term Prob."
                value={form.mediumTermProbability}
                onChangeText={(t: string) =>
                  setForm({ ...form, mediumTermProbability: t })
                }
                placeholder="UP"
                theme={theme}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="MTPI Value (-1 to 1)"
                value={form.mtpiValue}
                onChangeText={(t: string) => {
                  // Allow only numbers, decimal point, and minus sign
                  const cleaned = t.replace(/[^0-9.-]/g, '');
                  // Ensure only one decimal point
                  const parts = cleaned.split('.');
                  const sanitized =
                    parts.length > 2
                      ? parts[0] + '.' + parts.slice(1).join('')
                      : cleaned;
                  setForm({ ...form, mtpiValue: sanitized });
                }}
                keyboardType="numeric"
                theme={theme}
              />
              {form.mtpiValue &&
                (() => {
                  const num = Number(form.mtpiValue);
                  const isValid = !isNaN(num) && num >= -1 && num <= 1;
                  return isValid ? null : (
                    <Text
                      style={{
                        color: theme.colors.error,
                        fontSize: 12,
                        marginTop: 4,
                      }}
                    >
                      Must be between -1 and 1
                    </Text>
                  );
                })()}
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Input
                label="Long Term Prob."
                value={form.longTermProbability}
                onChangeText={(t: string) =>
                  setForm({ ...form, longTermProbability: t })
                }
                placeholder="UP"
                theme={theme}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="LTPI Value (-1 to 1)"
                value={form.ltpiValue}
                onChangeText={(t: string) => {
                  // Allow only numbers, decimal point, and minus sign
                  const cleaned = t.replace(/[^0-9.-]/g, '');
                  // Ensure only one decimal point
                  const parts = cleaned.split('.');
                  const sanitized =
                    parts.length > 2
                      ? parts[0] + '.' + parts.slice(1).join('')
                      : cleaned;
                  setForm({ ...form, ltpiValue: sanitized });
                }}
                keyboardType="numeric"
                theme={theme}
              />
              {form.ltpiValue &&
                (() => {
                  const num = Number(form.ltpiValue);
                  const isValid = !isNaN(num) && num >= -1 && num <= 1;
                  return isValid ? null : (
                    <Text
                      style={{
                        color: theme.colors.error,
                        fontSize: 12,
                        marginTop: 4,
                      }}
                    >
                      Must be between -1 and 1
                    </Text>
                  );
                })()}
            </View>
          </View>

          <Input
            label="Description"
            value={form.description}
            onChangeText={(t: string) => setForm({ ...form, description: t })}
            multiline
            theme={theme}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 10,
            }}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.colors.onBackground, marginBottom: 0 },
              ]}
            >
              Assets
            </Text>
            <TouchableOpacity onPress={handleAddAsset}>
              <Text
                style={{
                  color: theme.colors.primary,
                  fontFamily: 'Inter-Bold',
                }}
              >
                + Add Asset
              </Text>
            </TouchableOpacity>
          </View>

          {form.assets.map((asset, index) => (
            <View key={index} style={styles.assetRow}>
              <View style={{ flex: 2, marginRight: 10 }}>
                <Input
                  label="Symbol"
                  value={asset.symbol}
                  onChangeText={t => handleAssetChange(index, 'symbol', t)}
                  theme={theme}
                />
              </View>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Input
                  label="%"
                  value={asset.percentage}
                  onChangeText={t => handleAssetChange(index, 'percentage', t)}
                  keyboardType="numeric"
                  theme={theme}
                />
              </View>
              {form.assets.length > 1 && (
                <TouchableOpacity
                  onPress={() => handleRemoveAsset(index)}
                  style={{ marginTop: 25 }}
                >
                  <Text style={{ color: theme.colors.error, fontSize: 20 }}>
                    🗑️
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <Text
            style={{
              color: theme.colors.text.muted,
              textAlign: 'right',
              marginTop: 5,
            }}
          >
            Total: {calculateTotalPercentage()}%
          </Text>

          <Button
            label="Create Signal"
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
          borderColor: theme.colors.border,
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
    fontFamily: 'Inter-Bold',
    marginLeft: horizontalScale(10),
  },
  content: { padding: horizontalScale(20), paddingBottom: verticalScale(50) },
  inputContainer: { marginBottom: verticalScale(15) },
  label: {
    marginBottom: verticalScale(5),
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Medium',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: horizontalScale(15),
    fontFamily: 'Inter-Regular',
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
});

export default CreateSignalScreen;
