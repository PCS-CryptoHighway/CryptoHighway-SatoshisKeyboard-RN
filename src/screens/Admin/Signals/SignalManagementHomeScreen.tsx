import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import { buyukHarf } from '../../../sk/harf/harf';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { AdminHeader } from '../Caravan/CaravanAdminShared';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { getCurrentSignal } from '../../../services/signal/signal.service';
import { ICurrentSignal } from '../../../services/signal/signal.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { oranMetni } from '../../../sk/sayi/sayi';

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
  const r = useRenk();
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
        accent: r('vurgu', K.cyan),
        route: 'CreateSignal',
        disabled: false,
      },
      {
        title: 'Update Current',
        eyebrow: 'EDIT',
        description: 'Edit the latest signal.',
        accent: r('amber', K.secondary),
        route: 'UpdateSignal',
        disabled: !signal,
      },
      {
        title: 'Signal History',
        eyebrow: 'PAST',
        description: 'Review previous signals.',
        accent: r('kazanc', K.success),
        route: 'SignalHistory',
        disabled: false,
      },
    ],
    [signal, r],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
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
              backgroundColor: r('kart', K.cardBg),
              borderColor: r('vurgu', K.cyan20, 0.2),
            },
          ]}
        >
          <Text style={[styles.heroTitle, { color: r('metin', K.white2) }]}>
            Signal Management
          </Text>
          <Text
            style={[
              styles.heroDescription,
              { color: r('metinYumusak', K.textMutedDark) },
            ]}
          >
            Create, update and review signals from one place.
          </Text>
        </View>

        <View
          style={[
            styles.snapshotCard,
            {
              backgroundColor: r('kart', K.cardBg),
              borderColor: r('vurgu', K.cyan20, 0.2),
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: r('soluk', K.textMutedDark) }]}>
            {buyukHarf('Active signal snapshot', 'kod')}
          </Text>

          {loading ? (
            <View style={styles.snapshotState}>
              <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
              <Text
                style={[
                  styles.snapshotStateText,
                  { color: r('soluk', K.textMutedDark) },
                ]}
              >
                Fetching the latest signal
              </Text>
            </View>
          ) : signal ? (
            <>
              <Text
                style={[styles.snapshotTitle, { color: r('metin', K.white2) }]}
              >
                {signal.currentMarket}
              </Text>
              <Text
                style={[
                  styles.snapshotDescription,
                  { color: r('metinYumusak', K.textMutedDark) },
                ]}
              >
                {signal.description}
              </Text>
              <View style={styles.metricsRow}>
                <SnapshotMetric
                  label="Trend"
                  value={signal.marketTrend}
                />
                <SnapshotMetric
                  label="Assets"
                  value={String(signal.assets.length)}
                />
                <SnapshotMetric
                  label="Updated"
                  value={formatAdminDateTime(signal.updatedAt)}
                  wide
                />
              </View>
              <View style={styles.assetRow}>
                {signal.assets.map(asset => (
                  <View
                    key={asset.id}
                    style={[
                      styles.assetPill,
                      { backgroundColor: r('girdi', K.surface2) },
                    ]}
                  >
                    <Text
                      style={[
                        styles.assetPillText,
                        { color: r('metin', K.white2) },
                      ]}
                    >
                      {asset.symbol.toUpperCase()} {oranMetni(asset.percentage, 'en')}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <Text
                style={[styles.snapshotTitle, { color: r('metin', K.white2) }]}
              >
                No current signal
              </Text>
              <Text
                style={[
                  styles.snapshotDescription,
                  { color: r('metinYumusak', K.textMutedDark) },
                ]}
              >
                {errorMessage ??
                  'Create the first signal to unlock patch and history workflows.'}
              </Text>
            </>
          )}
        </View>

        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { color: r('metin', K.white2) }]}>
            Actions
          </Text>
          <Text
            style={[
              styles.sectionSubtitle,
              { color: r('metinYumusak', K.textMutedDark) },
            ]}
          >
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
                  backgroundColor: r('kart', K.cardBg),
                  borderColor: r('vurgu', K.cyan20, 0.2),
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
                        { color: r('solukIkincil', K.textMutedDark) },
                      ]}
                    >
                      {buyukHarf('unavailable', 'kod')}
                    </Text>
                  ) : null}
                </View>
                <Text
                  style={[styles.actionTitle, { color: r('metin', K.white2) }]}
                >
                  {card.title}
                </Text>
                <Text
                  style={[
                    styles.actionDescription,
                    { color: r('metinYumusak', K.textMutedDark) },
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
  wide?: boolean;
};

const SnapshotMetric = ({ label, value, wide }: SnapshotMetricProps) => {
  const r = useRenk();

  return (
    <View
      style={[
        styles.metricCard,
        wide ? styles.metricCardWide : styles.metricCardDefault,
        {
          backgroundColor: r('girdi', K.surface2),
          borderColor: r('cizgi', K.white10),
        },
      ]}
    >
      <Text style={[styles.metricLabel, { color: r('soluk', K.textMutedDark) }]}>
        {label}
      </Text>
      <Text style={[styles.metricValue, { color: r('metin', K.white2) }]}>
        {value}
      </Text>
    </View>
  );
};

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
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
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
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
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
