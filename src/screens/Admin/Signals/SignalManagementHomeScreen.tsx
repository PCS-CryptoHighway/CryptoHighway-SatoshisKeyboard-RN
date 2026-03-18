import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { AdminHeader } from '../Caravan/CaravanAdminShared';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { Theme } from '../../../providers/ThemeProvider/theme';
import { COLORS } from '../../../theme/colors';
import { getCurrentSignal } from '../../../services/signal/signal.service';
import { ICurrentSignal } from '../../../services/signal/signal.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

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

const SignalManagementHomeScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [signal, setSignal] = useState<ICurrentSignal | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    let active = true;

    const loadCurrentSignal = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const currentSignal = await getCurrentSignal();
        if (!active) {
          return;
        }

        setSignal(currentSignal);
      } catch (error) {
        if (!active) {
          return;
        }

        setSignal(null);
        setErrorMessage(
          resolveErrorMessage(error, 'Current signal is not available yet.'),
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCurrentSignal();

    return () => {
      active = false;
    };
  }, [isFocused]);

  const actionCards = useMemo(
    () => [
      {
        title: 'Create Signal',
        eyebrow: 'NEW',
        description: 'Create a new signal.',
        accent: theme.colors.primary,
        route: 'CreateSignal',
        disabled: false,
      },
      {
        title: 'Update Current',
        eyebrow: 'EDIT',
        description: 'Edit the latest signal.',
        accent: theme.colors.secondary,
        route: 'UpdateSignal',
        disabled: !signal,
      },
      {
        title: 'Signal History',
        eyebrow: 'PAST',
        description: 'Review previous signals.',
        accent: theme.colors.success,
        route: 'SignalHistory',
        disabled: false,
      },
    ],
    [
      signal,
      theme.colors.primary,
      theme.colors.secondary,
      theme.colors.success,
    ],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <AdminHeader
        title="Signal Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'What are Signals?', body: 'Signals are trading recommendations shared with users. Each signal contains asset allocations with target percentages.' },
          { title: 'Current Signal', body: 'The active signal is displayed at the top. Users see this signal in the app and can apply it to their portfolio.' },
          { title: 'Create vs Update', body: 'Use "Create Signal" to publish a brand new signal. Use "Update Signal" to modify the currently active one.' },
          { title: 'Signal History', body: 'Review all previously published signals and their performance data.' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: COLORS.cardBg,
              borderColor: COLORS.cyan20,
            },
          ]}
        >
          <Text style={[styles.heroTitle, { color: theme.colors.onBackground }]}>
            Signal Management
          </Text>
          <Text
            style={[styles.heroDescription, { color: theme.colors.text.muted }]}
          >
            Create, update and review signals from one place.
          </Text>
        </View>

        <View
          style={[
            styles.snapshotCard,
            {
              backgroundColor: COLORS.cardBg,
              borderColor: COLORS.cyan20,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: theme.colors.text.muted }]}>
            Active signal snapshot
          </Text>

          {loading ? (
            <View style={styles.snapshotState}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text
                style={[styles.snapshotStateText, { color: theme.colors.text.muted }]}
              >
                Fetching the latest signal
              </Text>
            </View>
          ) : signal ? (
            <>
              <Text
                style={[styles.snapshotTitle, { color: theme.colors.onBackground }]}
              >
                {signal.currentMarket}
              </Text>
              <Text
                style={[styles.snapshotDescription, { color: theme.colors.text.muted }]}
              >
                {signal.description}
              </Text>
              <View style={styles.metricsRow}>
                <SnapshotMetric
                  label="Trend"
                  value={signal.marketTrend}
                  theme={theme}
                />
                <SnapshotMetric
                  label="Assets"
                  value={String(signal.assets.length)}
                  theme={theme}
                />
                <SnapshotMetric
                  label="Updated"
                  value={formatAdminDateTime(signal.updatedAt)}
                  theme={theme}
                  wide
                />
              </View>
              <View style={styles.assetRow}>
                {signal.assets.map(asset => (
                  <View
                    key={asset.id}
                    style={[
                      styles.assetPill,
                      { backgroundColor: COLORS.surface2 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.assetPillText,
                        { color: theme.colors.onBackground },
                      ]}
                    >
                      {asset.symbol.toUpperCase()} {asset.percentage}%
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <Text
                style={[styles.snapshotTitle, { color: theme.colors.onBackground }]}
              >
                No current signal
              </Text>
              <Text
                style={[styles.snapshotDescription, { color: theme.colors.text.muted }]}
              >
                {errorMessage ??
                  'Create the first signal to unlock patch and history workflows.'}
              </Text>
            </>
          )}
        </View>

        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Actions
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.text.muted }]}>
            Choose what you want to do.
          </Text>

          {actionCards.map(card => (
            <Pressable
              key={card.route}
              disabled={card.disabled}
              onPress={() => navigation.navigate(card.route)}
              style={[
                styles.actionCard,
                card.disabled ? styles.actionCardDisabled : null,
                {
                  backgroundColor: COLORS.cardBg,
                  borderColor: COLORS.cyan20,
                },
              ]}
            >
              <View
                style={[
                  styles.actionAccent,
                  { backgroundColor: card.accent },
                ]}
              />
              <View style={styles.actionCopy}>
                <View style={styles.actionHeaderRow}>
                  <Text
                    style={[styles.actionEyebrow, { color: card.accent }]}
                  >
                    {card.eyebrow}
                  </Text>
                  {card.disabled ? (
                    <Text
                      style={[
                        styles.actionDisabledLabel,
                        { color: theme.colors.text.muted },
                      ]}
                    >
                      unavailable
                    </Text>
                  ) : null}
                </View>
                <Text
                  style={[styles.actionTitle, { color: theme.colors.onBackground }]}
                >
                  {card.title}
                </Text>
                <Text
                  style={[
                    styles.actionDescription,
                    { color: theme.colors.text.muted },
                  ]}
                >
                  {card.description}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

type SnapshotMetricProps = {
  label: string;
  value: string;
  theme: Theme;
  wide?: boolean;
};

const SnapshotMetric = ({ label, value, theme, wide }: SnapshotMetricProps) => (
  <View
    style={[
      styles.metricCard,
      wide ? styles.metricCardWide : styles.metricCardDefault,
      {
        backgroundColor: COLORS.surface2,
        borderColor: COLORS.white10,
      },
    ]}
  >
    <Text style={[styles.metricLabel, { color: theme.colors.text.muted }]}>
      {label}
    </Text>
    <Text style={[styles.metricValue, { color: theme.colors.onBackground }]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  actionAccent: {
    borderRadius: 999,
    height: '100%',
    width: horizontalScale(4),
  },
  actionCard: {
    borderRadius: moderateScale(24),
    borderWidth: 1,
    flexDirection: 'row',
    gap: horizontalScale(14),
    marginTop: verticalScale(12),
    padding: horizontalScale(18),
  },
  actionCardDisabled: {
    opacity: 0.45,
  },
  actionCopy: {
    flex: 1,
  },
  actionDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(19),
    marginTop: verticalScale(8),
  },
  actionDisabledLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    textTransform: 'uppercase',
  },
  actionEyebrow: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    letterSpacing: 0.3,
  },
  actionHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    marginTop: verticalScale(10),
  },
  actionsSection: {
    marginTop: verticalScale(22),
  },
  assetPill: {
    borderRadius: 999,
    marginRight: horizontalScale(8),
    marginTop: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  assetPillText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
  },
  assetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: verticalScale(6),
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  header: {
    paddingHorizontal: horizontalScale(12),
    paddingTop: verticalScale(Platform.OS === 'android' ? 34 : 52),
  },
  heroCard: {
    borderRadius: moderateScale(28),
    borderWidth: 1,
    padding: horizontalScale(20),
  },
  heroDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
  },
  heroTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(25),
    marginTop: verticalScale(14),
  },
  metricCard: {
    borderRadius: moderateScale(18),
    borderWidth: 1,
    minHeight: verticalScale(78),
    padding: horizontalScale(12),
  },
  metricCardDefault: {
    flexBasis: '31%',
  },
  metricLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
  },
  metricCardWide: {
    flexBasis: '100%',
  },
  metricValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    marginTop: verticalScale(8),
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(18),
  },
  sectionLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    marginTop: verticalScale(6),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
  },
  snapshotCard: {
    borderRadius: moderateScale(28),
    borderWidth: 1,
    marginTop: verticalScale(16),
    padding: horizontalScale(20),
  },
  snapshotDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
  },
  snapshotState: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: verticalScale(18),
  },
  snapshotStateText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    marginLeft: horizontalScale(12),
  },
  snapshotTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    marginTop: verticalScale(14),
  },
});

export default SignalManagementHomeScreen;
