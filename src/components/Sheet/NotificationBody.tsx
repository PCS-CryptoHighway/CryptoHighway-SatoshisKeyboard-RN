import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { SheetAPI } from '../../store/sheetStore';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from '../../hook/notification.hook';
import {
  NotificationTopic,
  ALL_TOPICS,
} from '../../services/notification/notification.types';
import { BottomSheetScrollView, BottomSheetView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../Button';
import Spacer from '../Spacer';
import * as RNLocalize from 'react-native-localize';

/**
 * X96: sabit durakta içerik panelden uzunsa kaymıyordu, Save'e ulaşılmıyordu (ölçüldü: ölçek
 * 1,6, %85). Host'un ölçüsüz sarmalı kaydırıcıya sınır vermez. ⓘ ile aynı yol (X90): boy gövdeden,
 * tavan %85, sarmal yok; kısa içerikte panel içerik kadar.
 */
export const bildirimPaneliSecenekleri = () => ({
  enableDynamicSizing: true,
  maxDynamicContentSize: Dimensions.get('window').height * 0.85,
  allowBackdropClose: true,
  wrapWithBase: false,
});

interface NotificationBodyProps {
  id: string;
}

const NotificationBody: React.FC<NotificationBodyProps> = ({ id }) => {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'settingsScreen.notifications',
  });
  const { theme } = useTheme();
  const altBosluk = useSafeAreaInsets().bottom;
  const { data: preferences, isLoading } = useNotificationPreferences();
  const { mutateAsync: updatePreferences, isPending } =
    useUpdateNotificationPreferences();

  const [pushEnabled, setPushEnabled] = useState(false);
  const [allowedTopics, setAllowedTopics] = useState<NotificationTopic[]>([]);

  useEffect(() => {
    if (preferences) {
      setPushEnabled(preferences.pushEnabled);
      setAllowedTopics(preferences.allowedTopics || []);
    }
  }, [preferences]);

  const handleTogglePush = (value: boolean) => {
    setPushEnabled(value);
  };

  const handleToggleTopic = (topic: NotificationTopic) => {
    setAllowedTopics(prev => {
      if (prev.includes(topic)) {
        return prev.filter(topicItem => topicItem !== topic);
      } else {
        return [...prev, topic];
      }
    });
  };

  const handleSave = async () => {
    try {
      const locales = RNLocalize.getLocales();
      const locale = locales[0]?.languageCode || 'en';
      const timezone = RNLocalize.getTimeZone() || 'UTC';

      await updatePreferences({
        pushEnabled,
        locale,
        timezone,
        allowedTopics,
      });

      SheetAPI.close(id);
    } catch (error) {
      console.error('Failed to update notification preferences:', error);
    }
  };

  const getTopicLabel = (topic: NotificationTopic): string => {
    const topicMap: Record<NotificationTopic, string> = {
      SYSTEM: t('topics.SYSTEM', 'System'),
      MARKETPLACE: t('topics.MARKETPLACE', 'Marketplace'),
      TRADE: t('topics.TRADE', 'Trade'),
      MARKETING: t('topics.MARKETING', 'Marketing'),
      SOCIAL: t('topics.SOCIAL', 'Social'),
    };
    return topicMap[topic] || topic;
  };

  if (isLoading) {
    return (
      <BottomSheetView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </BottomSheetView>
    );
  }

  return (
    <BottomSheetScrollView
        style={styles.container}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: verticalScale(20) + altBosluk }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('title', 'Notification Settings')}
        </Text>

        <Spacer height={verticalScale(24)} />

        {/* Push Notifications Toggle */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabelContainer}>
              <Text
                style={[
                  styles.switchLabel,
                  { color: theme.colors.onBackground },
                ]}
              >
                {t('pushEnabled', 'Push Notifications')}
              </Text>
              <Text
                style={[
                  styles.switchDescription,
                  { color: theme.colors.text.muted },
                ]}
              >
                {t('pushDescription', 'Enable or disable push notifications')}
              </Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={handleTogglePush}
              trackColor={{
                false: theme.colors.surfaceVariant,
                true: theme.colors.primary,
              }}
              thumbColor={theme.colors.onBackground}
            />
          </View>
        </View>

        <Spacer height={verticalScale(24)} />

        {/* Topic Selection */}
        <>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.onBackground }]}
          >
            {t('topicsTitle', 'Notification Topics')}
          </Text>
          <Spacer height={verticalScale(12)} />
          <Text
            style={[
              styles.sectionDescription,
              { color: theme.colors.text.muted },
            ]}
          >
            {t(
              'topicsDescription',
              'Select which types of notifications you want to receive',
            )}
          </Text>
          <Spacer height={verticalScale(16)} />

          {ALL_TOPICS.map(topic => {
            const isAllowed = allowedTopics.includes(topic);
            const isEnabled = pushEnabled;

            return (
              <View
                key={topic}
                style={[
                  styles.topicRow,
                  // Push kapalıysa hepsi silik, açıksa sadece seçilmeyenler silik
                  !isEnabled || !isAllowed ? { opacity: 0.4 } : { opacity: 1 },
                ]}
              >
                <Text
                  style={[
                    styles.topicLabel,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  {getTopicLabel(topic)}
                </Text>
                <Switch
                  value={isAllowed}
                  disabled={!isEnabled}
                  onValueChange={
                    isEnabled ? () => handleToggleTopic(topic) : undefined
                  }
                  trackColor={{
                    false: theme.colors.surfaceVariant,
                    true: theme.colors.primary,
                  }}
                  thumbColor={theme.colors.onBackground}
                />
              </View>
            );
          })}
        </>

        <Spacer height={verticalScale(32)} />

        <Button
          label={t('save', 'Save')}
          onPress={handleSave}
          color={[theme.colors.primary, theme.colors.onPrimary]}
          loading={isPending}
        />
      </BottomSheetScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  contentContainer: {
    paddingBottom: verticalScale(20),
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: verticalScale(200),
  },
  title: {
    fontSize: moderateScale(22),
    fontFamily: 'Inter-Bold',
    marginBottom: verticalScale(8),
  },
  section: {
    marginBottom: verticalScale(16),
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: horizontalScale(16),
  },
  switchLabel: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-SemiBold',
    marginBottom: verticalScale(4),
  },
  switchDescription: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Regular',
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-SemiBold',
    marginBottom: verticalScale(4),
  },
  sectionDescription: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Regular',
  },
  topicRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  topicLabel: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-Medium',
  },
});

export default NotificationBody;
