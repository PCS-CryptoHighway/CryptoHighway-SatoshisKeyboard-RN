import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import { Icon } from '../../../../../components/Icon';
import { useRewardedAd } from '../../../../../hook/ads/useRewardedAd';
import { useAuthStore } from '../../../../../store/authStore';

type WatchAdSectionProps = {
  onRewardEarned?: () => void;
};

const WatchAdSection = ({ onRewardEarned }: WatchAdSectionProps) => {
  const { t } = useTranslation();

  const uid = useAuthStore(state => state.user?.uid);

  const handleRewarded = useCallback(() => {
    onRewardEarned?.();
  }, [onRewardEarned]);

  const { isReady, isLoading, showAd } = useRewardedAd({
    onRewarded: handleRewarded,
    customData: uid, // SSV callback'inde backend userId'yi buradan alacak
  });

  const canWatch = isReady;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.adBadge}>
          <Text style={styles.adBadgeText}>AD</Text>
        </View>
        {!canWatch && (
          <View style={styles.loadingBadge}>
            <Text style={styles.loadingBadgeText}>
              {isLoading ? t('caravan.ad.loading') : t('caravan.ad.comingSoon')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View
          style={[styles.iconWrapper, canWatch && styles.iconWrapperActive]}
        >
          <Icon
            name="play"
            size={32}
            color={canWatch ? COLORS.cyan : COLORS.cyan40}
          />
        </View>
        <View style={styles.textBlock}>
          <Text style={[styles.title, canWatch && styles.titleActive]}>
            {t('caravan.ad.title')}
          </Text>
          <Text style={styles.subtitle}>{t('caravan.ad.subtitle')}</Text>
        </View>
      </View>

      <Pressable
        onPress={showAd}
        disabled={!canWatch}
        style={[styles.watchBtn, canWatch && styles.watchBtnActive]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={COLORS.cyan40} />
        ) : (
          <>
            <Icon
              name="play"
              size={14}
              color={canWatch ? COLORS.cyan : COLORS.textMutedDark5}
            />
            <Text
              style={[
                styles.watchBtnLabel,
                canWatch && styles.watchBtnLabelActive,
              ]}
            >
              {t('caravan.ad.watchBtn')}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
};

export default React.memo(WatchAdSection);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
    marginBottom: verticalScale(10),
    gap: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  adBadge: {
    backgroundColor: COLORS.white10,
    paddingHorizontal: horizontalScale(7),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
  },
  adBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    color: COLORS.white40,
    letterSpacing: 1,
  },
  loadingBadge: {
    backgroundColor: `${COLORS.cyan}15`,
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(6),
  },
  loadingBadgeText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.cyan40,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(14),
  },
  iconWrapper: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.white5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperActive: {
    backgroundColor: `${COLORS.cyan}10`,
  },
  textBlock: {
    flex: 1,
    gap: verticalScale(3),
  },
  title: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: COLORS.white60,
  },
  titleActive: {
    color: COLORS.white,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.textMutedDark5,
  },
  watchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
    paddingVertical: verticalScale(10),
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(10),
    opacity: 0.5,
  },
  watchBtnActive: {
    backgroundColor: `${COLORS.cyan}15`,
    opacity: 1,
  },
  watchBtnLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.textMutedDark5,
  },
  watchBtnLabelActive: {
    color: COLORS.cyan,
  },
});
