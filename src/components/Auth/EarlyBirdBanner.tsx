import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useUserCount } from '../../hook/useUserCount';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import { useTranslation } from 'react-i18next';

interface EarlyBirdBannerProps {
  style?: object;
}

/**
 * İlk 10.000 kullanıcıya özel early bird banner
 * Login ve Register sayfalarında gösterilir
 */
export const EarlyBirdBanner: React.FC<EarlyBirdBannerProps> = ({ style }) => {
  const { data, isLoading } = useUserCount();
  const { theme } = useTheme();
  const { t } = useTranslation();

  // Early bird bitmiş veya yükleniyor
  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.primary + '20' },
          style,
        ]}
      >
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }

  // Early bird aktif değilse gösterme
  if (!data?.isEarlyBirdActive) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.primary + '20',
          borderColor: theme.colors.primary + '40',
        },
        style,
      ]}
    >
      <Text style={[styles.emoji]}>🎁</Text>
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: theme.colors.primary }]}>
          {t('earlyBird.title', { defaultValue: 'Early Bird Bonus!' })}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.text.muted }]}>
          {t('earlyBird.description', {
            remaining: data.remaining.toLocaleString(),
            defaultValue: `İlk 10.000 kullanıcıya özel! ${data.remaining.toLocaleString()} kişilik yer kaldı.`,
          })}
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
        <Text
          style={[
            styles.badgeText,
            { color: theme.colors.onPrimary || '#FFF' },
          ]}
        >
          {data.remaining.toLocaleString()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    marginBottom: verticalScale(16),
  },
  emoji: {
    fontSize: moderateScale(24),
    marginRight: horizontalScale(10),
  },
  textContainer: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    fontSize: moderateScale(12),
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    fontSize: moderateScale(11),
    marginTop: verticalScale(2),
  },
  badge: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(20),
    marginLeft: horizontalScale(8),
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    fontSize: moderateScale(12),
  },
});

export default EarlyBirdBanner;
