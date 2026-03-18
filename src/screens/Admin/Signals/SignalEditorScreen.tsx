import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AdminHeader } from '../Caravan/CaravanAdminShared';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { Theme } from '../../../providers/ThemeProvider/theme';
import { COLORS } from '../../../theme/colors';
import {
  createSignal,
  getCurrentSignal,
  updateCurrentSignal,
} from '../../../services/signal/signal.service';
import {
  CreateSignalRequest,
  ICurrentSignal,
} from '../../../services/signal/signal.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

type SignalEditorMode = 'create' | 'update';

type SignalEditorScreenProps = {
  mode: SignalEditorMode;
};

type SignalAssetDraft = {
  symbol: string;
  percentage: string;
};

type SignalFormState = {
  truePositionLabel: string;
  currentMarket: string;
  marketTrend: string;
  trendValue: string;
  mediumTermProbability: string;
  mtpiValue: string;
  longTermProbability: string;
  ltpiValue: string;
  description: string;
  assets: SignalAssetDraft[];
};

const EMPTY_ASSET = (): SignalAssetDraft => ({
  symbol: '',
  percentage: '',
});

const DEFAULT_FORM_STATE: SignalFormState = {
  truePositionLabel: '',
  currentMarket: '',
  marketTrend: '',
  trendValue: '',
  mediumTermProbability: '',
  mtpiValue: '',
  longTermProbability: '',
  ltpiValue: '',
  description: '',
  assets: [{ symbol: 'BTC', percentage: '100' }],
};

const formatAdminDateTime = (value?: string) => {
  if (!value) return 'Not available';

  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const sanitizeNumberInput = (value: string, allowNegative = false) => {
  const cleaned = value.replace(allowNegative ? /[^0-9.-]/g : /[^0-9.]/g, '');
  const signNormalized = allowNegative
    ? cleaned.replace(/(?!^)-/g, '')
    : cleaned.replace(/-/g, '');
  const segments = signNormalized.split('.');
  if (segments.length <= 2) {
    return signNormalized;
  }

  return `${segments[0]}.${segments.slice(1).join('')}`;
};

const calculateTotalPercentage = (assets: SignalAssetDraft[]) => {
  return assets.reduce((sum, asset) => sum + (Number(asset.percentage) || 0), 0);
};

const normalizeOptionalText = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const mapSignalToForm = (signal: ICurrentSignal): SignalFormState => ({
  truePositionLabel: signal.truePositionLabel ?? '',
  currentMarket: signal.currentMarket ?? '',
  marketTrend: signal.marketTrend ?? '',
  trendValue: String(signal.trendValue ?? ''),
  mediumTermProbability: signal.mediumTermProbability ?? '',
  mtpiValue: String(signal.mtpiValue ?? ''),
  longTermProbability: signal.longTermProbability ?? '',
  ltpiValue: String(signal.ltpiValue ?? ''),
  description: signal.description ?? '',
  assets:
    signal.assets.length > 0
      ? signal.assets.map(asset => ({
          symbol: asset.symbol,
          percentage: String(asset.percentage),
        }))
      : [EMPTY_ASSET()],
});

const validateForm = (form: SignalFormState) => {
  const requiredFields: Array<[string, string]> = [
    [form.currentMarket, 'Current Market'],
    [form.marketTrend, 'Market Trend'],
    [form.trendValue, 'Trend Value'],
    [form.mediumTermProbability, 'Medium Term Probability'],
    [form.mtpiValue, 'MTPI Value'],
    [form.longTermProbability, 'Long Term Probability'],
    [form.ltpiValue, 'LTPI Value'],
    [form.description, 'Description'],
  ];

  for (const [value, label] of requiredFields) {
    if (!value.trim()) {
      return `${label} is required`;
    }
  }

  const numericFields: Array<[string, string]> = [
    [form.trendValue, 'Trend Value'],
    [form.mtpiValue, 'MTPI Value'],
    [form.ltpiValue, 'LTPI Value'],
  ];

  for (const [value, label] of numericFields) {
    if (Number.isNaN(Number(value))) {
      return `${label} must be a valid number`;
    }
  }

  if (form.assets.length === 0) {
    return 'At least one asset is required';
  }

  for (const asset of form.assets) {
    if (!asset.symbol.trim()) {
      return 'Every asset must have a symbol';
    }

    const percentage = Number(asset.percentage);
    if (Number.isNaN(percentage) || percentage < 0 || percentage > 100) {
      return 'Asset percentages must be between 0 and 100';
    }
  }

  const total = calculateTotalPercentage(form.assets);
  if (Math.abs(total - 100) > 0.1) {
    return `Asset total must be 100%. Current total: ${total.toFixed(2)}%`;
  }

  return null;
};

const buildSignalPayload = (
  form: SignalFormState,
): CreateSignalRequest => ({
  truePositionLabel: normalizeOptionalText(form.truePositionLabel),
  currentMarket: form.currentMarket.trim(),
  marketTrend: form.marketTrend.trim(),
  trendValue: Number(form.trendValue),
  mediumTermProbability: form.mediumTermProbability.trim(),
  mtpiValue: Number(form.mtpiValue),
  longTermProbability: form.longTermProbability.trim(),
  ltpiValue: Number(form.ltpiValue),
  description: form.description.trim(),
  assets: form.assets.map(asset => ({
    symbol: asset.symbol.trim().toUpperCase(),
    percentage: Number(asset.percentage),
  })),
});

const resolveErrorMessage = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string' &&
    error.message.trim()
  ) {
    return error.message;
  }

  return fallback;
};

const SignalEditorScreen = ({ mode }: SignalEditorScreenProps) => {
  const isUpdateMode = mode === 'update';
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [form, setForm] = useState<SignalFormState>(DEFAULT_FORM_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [loadingSignal, setLoadingSignal] = useState(isUpdateMode);
  const [loadedSignal, setLoadedSignal] = useState<ICurrentSignal | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isUpdateMode) {
      return;
    }

    let active = true;

    const loadSignal = async () => {
      try {
        setLoadingSignal(true);
        setLoadError(null);
        const signal = await getCurrentSignal();
        if (!active) {
          return;
        }

        setLoadedSignal(signal);
        setForm(mapSignalToForm(signal));
      } catch (error) {
        if (!active) {
          return;
        }

        setLoadError(
          resolveErrorMessage(error, 'Failed to load the current signal'),
        );
      } finally {
        if (active) {
          setLoadingSignal(false);
        }
      }
    };

    loadSignal();

    return () => {
      active = false;
    };
  }, [isUpdateMode]);

  const totalPercentage = useMemo(
    () => calculateTotalPercentage(form.assets),
    [form.assets],
  );

  const title = isUpdateMode ? 'Update Signal' : 'Create Signal';
  const heroDescription = isUpdateMode
    ? 'The latest signal is loaded automatically. Update the fields and save.'
    : 'Fill in the signal details and create a new signal.';

  const setField = (key: keyof SignalFormState, value: string) => {
    setForm(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleAddAsset = () => {
    setForm(prev => ({
      ...prev,
      assets: [...prev.assets, EMPTY_ASSET()],
    }));
  };

  const handleRemoveAsset = (index: number) => {
    setForm(prev => ({
      ...prev,
      assets: prev.assets.filter((_, assetIndex) => assetIndex !== index),
    }));
  };

  const handleAssetChange = (
    index: number,
    key: keyof SignalAssetDraft,
    value: string,
  ) => {
    setForm(prev => ({
      ...prev,
      assets: prev.assets.map((asset, assetIndex) =>
        assetIndex === index ? { ...asset, [key]: value } : asset,
      ),
    }));
  };

  const handleSubmit = async () => {
    const validationError = validateForm(form);
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setSubmitting(true);
      const payload = buildSignalPayload(form);

      if (isUpdateMode) {
        const updatedSignal = await updateCurrentSignal(payload);
        setLoadedSignal(updatedSignal);
        setForm(mapSignalToForm(updatedSignal));
      } else {
        await createSignal(payload);
        setForm(DEFAULT_FORM_STATE);
      }

      Alert.alert(
        'Success',
        isUpdateMode
          ? 'Current signal patched successfully.'
          : 'Signal created successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      Alert.alert(
        'Error',
        resolveErrorMessage(
          error,
          isUpdateMode
            ? 'Failed to update the current signal'
            : 'Failed to create the signal',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderBody = () => {
    if (loadingSignal) {
      return (
        <View style={styles.stateCard}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.stateTitle, { color: theme.colors.onBackground }]}>
            Loading current signal
          </Text>
          <Text style={[styles.stateText, { color: theme.colors.text.muted }]}>
            The latest backend signal is being fetched to prefill the patch form.
          </Text>
        </View>
      );
    }

    if (isUpdateMode && loadError) {
      return (
        <View style={styles.stateCard}>
          <Text style={[styles.stateTitle, { color: theme.colors.onBackground }]}>
            Current signal unavailable
          </Text>
          <Text style={[styles.stateText, { color: theme.colors.text.muted }]}>
            {loadError}
          </Text>
          <Button
            label="Back To Signal Management"
            onPress={() => navigation.goBack()}
            style={[styles.secondaryButton, styles.secondaryButtonText]}
            filled={false}
          />
        </View>
      );
    }

    return (
      <>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: COLORS.cardBg,
              borderColor: COLORS.cyan20,
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            {loadedSignal ? (
              <Text style={[styles.heroMetaText, { color: theme.colors.text.muted }]}>
                Last updated {formatAdminDateTime(loadedSignal.updatedAt)}
              </Text>
            ) : null}
          </View>
          <Text style={[styles.heroTitle, { color: theme.colors.onBackground }]}>
            {title}
          </Text>
          <Text
            style={[styles.heroDescription, { color: theme.colors.text.muted }]}
          >
            {heroDescription}
          </Text>
          {loadedSignal ? (
            <View style={styles.heroMetricsRow}>
              <MetricChip
                label="Signal ID"
                value={loadedSignal.id.slice(0, 8).toUpperCase()}
                theme={theme}
              />
              <MetricChip
                label="Assets"
                value={String(loadedSignal.assets.length)}
                theme={theme}
              />
              <MetricChip
                label="Trend"
                value={loadedSignal.marketTrend}
                theme={theme}
              />
            </View>
          ) : null}
        </View>

        <SectionCard
          theme={theme}
          title="Market Frame"
          subtitle="Main signal information."
        >
          <InputField
            label="True Position Label"
            value={form.truePositionLabel}
            onChangeText={value => setField('truePositionLabel', value)}
            placeholder="Optional label for current position narrative"
            theme={theme}
          />
          <InputField
            label="Current Market"
            value={form.currentMarket}
            onChangeText={value => setField('currentMarket', value)}
            placeholder="BTC dominance, mean reversion, risk-on..."
            theme={theme}
          />
          <View style={styles.fieldRow}>
            <View style={styles.fieldColumn}>
              <InputField
                label="Market Trend"
                value={form.marketTrend}
                onChangeText={value => setField('marketTrend', value)}
                placeholder="BULL_MARKET"
                theme={theme}
              />
            </View>
            <View style={styles.fieldColumn}>
              <InputField
                label="Trend Value"
                value={form.trendValue}
                onChangeText={value =>
                  setField('trendValue', sanitizeNumberInput(value, true))
                }
                keyboardType="decimal-pad"
                placeholder="57"
                theme={theme}
              />
            </View>
          </View>
        </SectionCard>

        <SectionCard
          theme={theme}
          title="Probability Signals"
          subtitle="Probability and trend values."
        >
          <View style={styles.fieldRow}>
            <View style={styles.fieldColumn}>
              <InputField
                label="Medium Term Probability"
                value={form.mediumTermProbability}
                onChangeText={value => setField('mediumTermProbability', value)}
                placeholder="UP"
                theme={theme}
              />
            </View>
            <View style={styles.fieldColumn}>
              <InputField
                label="MTPI Value"
                value={form.mtpiValue}
                onChangeText={value =>
                  setField('mtpiValue', sanitizeNumberInput(value, true))
                }
                keyboardType="decimal-pad"
                placeholder="0.61"
                theme={theme}
              />
            </View>
          </View>
          <View style={styles.fieldRow}>
            <View style={styles.fieldColumn}>
              <InputField
                label="Long Term Probability"
                value={form.longTermProbability}
                onChangeText={value => setField('longTermProbability', value)}
                placeholder="UP"
                theme={theme}
              />
            </View>
            <View style={styles.fieldColumn}>
              <InputField
                label="LTPI Value"
                value={form.ltpiValue}
                onChangeText={value =>
                  setField('ltpiValue', sanitizeNumberInput(value, true))
                }
                keyboardType="decimal-pad"
                placeholder="1.0"
                theme={theme}
              />
            </View>
          </View>
        </SectionCard>

        <SectionCard
          theme={theme}
          title="Operator Notes"
          subtitle="Description shown with the signal."
        >
          <InputField
            label="Description"
            value={form.description}
            onChangeText={value => setField('description', value)}
            placeholder="Describe the thesis, positioning and watchouts."
            multiline
            theme={theme}
          />
        </SectionCard>

        <SectionCard
          theme={theme}
          title="Asset Allocation"
          subtitle="Total allocation must be 100%."
        >
          <View style={styles.assetsToolbar}>
            <View>
              <Text style={[styles.totalLabel, { color: theme.colors.text.muted }]}>
                Allocation total
              </Text>
              <Text
                style={[styles.totalValue, { color: theme.colors.onBackground }]}
              >
                {totalPercentage.toFixed(2)}%
              </Text>
            </View>
            <Pressable
              onPress={handleAddAsset}
              style={[
                styles.addAssetButton,
                { backgroundColor: theme.colors.primaryDark },
              ]}
            >
              <Text style={[styles.addAssetButtonText, { color: theme.colors.primary }]}>
                + Add Asset
              </Text>
            </Pressable>
          </View>

          {form.assets.map((asset, index) => (
            <View
              key={`${asset.symbol}-${index}`}
              style={[
                styles.assetCard,
                {
                  backgroundColor: COLORS.surface2,
                  borderColor: COLORS.white10,
                },
              ]}
            >
              <View style={styles.assetInputsRow}>
                <View style={[styles.fieldColumn, styles.assetSymbolColumn]}>
                  <InputField
                    label="Symbol"
                    value={asset.symbol}
                    onChangeText={value =>
                      handleAssetChange(index, 'symbol', value.toUpperCase())
                    }
                    placeholder="BTC"
                    theme={theme}
                  />
                </View>
                <View style={styles.assetPercentColumn}>
                  <InputField
                    label="Allocation %"
                    value={asset.percentage}
                    onChangeText={value =>
                      handleAssetChange(
                        index,
                        'percentage',
                        sanitizeNumberInput(value),
                      )
                    }
                    keyboardType="decimal-pad"
                    placeholder="40"
                    theme={theme}
                  />
                </View>
              </View>
              {form.assets.length > 1 ? (
                <Pressable
                  onPress={() => handleRemoveAsset(index)}
                  style={[
                    styles.removeAssetButton,
                    { borderColor: theme.colors.errorOpacity },
                  ]}
                >
                  <Text
                    style={[styles.removeAssetText, { color: theme.colors.error }]}
                  >
                    Remove Asset
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </SectionCard>

        <Button
          label={isUpdateMode ? 'Patch Current Signal' : 'Create Signal'}
          onPress={handleSubmit}
          loading={submitting}
          style={[styles.primaryButton]}
        />
      </>
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <AdminHeader
        title={title}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Signal Editor', body: 'Define the assets and their allocation percentages for this signal.' },
          { title: 'Allocations', body: 'Each asset gets a percentage. The total of all allocations should equal 100%.' },
          { title: 'Publishing', body: 'Once you save, the signal becomes immediately visible to all users who have signal access.' },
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
          {renderBody()}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

type SectionCardProps = {
  theme: Theme;
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

const SectionCard = ({
  theme,
  title,
  subtitle,
  children,
}: SectionCardProps) => (
  <View
    style={[
      styles.sectionCard,
      {
        backgroundColor: COLORS.cardBg,
        borderColor: COLORS.cyan20,
      },
    ]}
  >
    <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
      {title}
    </Text>
    <Text style={[styles.sectionSubtitle, { color: theme.colors.text.muted }]}>
      {subtitle}
    </Text>
    <View style={styles.sectionBody}>{children}</View>
  </View>
);

type MetricChipProps = {
  label: string;
  value: string;
  theme: Theme;
};

const MetricChip = ({ label, value, theme }: MetricChipProps) => (
  <View
    style={[
      styles.metricChip,
      {
        backgroundColor: COLORS.surface2,
        borderColor: COLORS.white10,
      },
    ]}
  >
    <Text style={[styles.metricChipLabel, { color: theme.colors.text.muted }]}>
      {label}
    </Text>
    <Text style={[styles.metricChipValue, { color: theme.colors.onBackground }]}>
      {value}
    </Text>
  </View>
);

type InputFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  multiline?: boolean;
  theme: Theme;
};

const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  theme,
}: InputFieldProps) => (
  <View style={styles.inputContainer}>
    <Text style={[styles.inputLabel, { color: theme.colors.text.muted }]}>
      {label}
    </Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.text.muted}
      keyboardType={keyboardType}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      style={[
        styles.input,
        {
          backgroundColor: COLORS.surface2,
          borderColor: COLORS.white10,
          color: theme.colors.onBackground,
          height: multiline ? verticalScale(120) : verticalScale(56),
        },
      ]}
    />
  </View>
);

const styles = StyleSheet.create({
  addAssetButton: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(10),
  },
  addAssetButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
  assetCard: {
    borderRadius: moderateScale(18),
    borderWidth: 1,
    marginTop: verticalScale(14),
    padding: horizontalScale(14),
  },
  assetInputsRow: {
    flexDirection: 'row',
    gap: horizontalScale(12),
  },
  assetPercentColumn: {
    flex: 1,
  },
  assetSymbolColumn: {
    flex: 1.4,
  },
  assetsToolbar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  fieldColumn: {
    flex: 1,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: horizontalScale(12),
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: horizontalScale(12),
    paddingTop: verticalScale(Platform.OS === 'android' ? 34 : 52),
  },
  heroCard: {
    borderRadius: moderateScale(28),
    borderWidth: 1,
    marginBottom: verticalScale(18),
    padding: horizontalScale(20),
  },
  heroDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
  },
  heroMetaText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  heroMetricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(18),
  },
  heroTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
    marginTop: verticalScale(14),
  },
  heroTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  input: {
    borderRadius: moderateScale(16),
    borderWidth: 1,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
  },
  inputContainer: {
    marginBottom: verticalScale(14),
  },
  inputLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(8),
  },
  metricChip: {
    borderRadius: moderateScale(18),
    borderWidth: 1,
    minWidth: horizontalScale(92),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
  },
  metricChipLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
  },
  metricChipValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    marginTop: verticalScale(4),
  },
  primaryButton: {
    marginTop: verticalScale(8),
  },
  removeAssetButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    marginTop: verticalScale(4),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  removeAssetText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
  },
  secondaryButton: {
    marginTop: verticalScale(18),
  },
  secondaryButtonText: {
    color: '#FFFFFF',
  },
  sectionBody: {
    marginTop: verticalScale(18),
  },
  sectionCard: {
    borderRadius: moderateScale(24),
    borderWidth: 1,
    marginBottom: verticalScale(18),
    padding: horizontalScale(18),
  },
  sectionSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
    marginTop: verticalScale(6),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
  },
  stateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(40),
  },
  stateText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
    textAlign: 'center',
  },
  stateTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    marginTop: verticalScale(18),
  },
  totalLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  totalValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    marginTop: verticalScale(2),
  },
});

export default SignalEditorScreen;
