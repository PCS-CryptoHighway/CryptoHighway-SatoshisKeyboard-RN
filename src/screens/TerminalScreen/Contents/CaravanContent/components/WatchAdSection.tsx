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
import type { AdPlacementStatus } from '../../../../../services/ads/adReward.service';

type WatchAdSectionProps = {
  /** Sunucunun `available` dediği mağaza-rayı placement'ları; boşsa hiçbir şey çizilmez. */
  placements: AdPlacementStatus[];
  onRewardEarned?: () => void;
};

/**
 * Reklam rayı — yalnız sunucunun bugün izin verdiği placement'lar
 * (`GET /caravan/ad-reward/status › available`). Eski sürüm sunucuya HİÇ
 * sormuyordu: günlük hakkı dolmuş oyuncu ve abone-bastırılmış oyuncu kartı
 * görüp reklamı sonuna dek izliyor, hiçbir şey almıyordu (Android notu K5;
 * iOS'ta aynı kusur 2026-09-08'de kapandı). Ödül miktarı sunucudan gelir;
 * "USD kazan" yazısı yalan olduğu için kalktı — placement Gold verir.
 */
const WatchAdSection = ({ placements, onRewardEarned }: WatchAdSectionProps) => {
  if (placements.length === 0) return null;
  return (
    <>
      {placements.map(p => (
        <PlacementCard key={p.code} placement={p} onRewardEarned={onRewardEarned} />
      ))}
    </>
  );
};

const PlacementCard = ({
  placement,
  onRewardEarned,
}: {
  placement: AdPlacementStatus;
  onRewardEarned?: () => void;
}) => {
  const { t } = useTranslation();
  const uid = useAuthStore(state => state.user?.uid);

  const handleRewarded = useCallback(() => {
    onRewardEarned?.();
  }, [onRewardEarned]);

  // SSV custom_data = "<uid>:<placement>" — sunucu `parseCustomData` bu
  // biçimi bekler; kolonsuz eski biçim generic yola düşer (iOS ikizi).
  const { isReady, isLoading, showAd } = useRewardedAd({
    onRewarded: handleRewarded,
    customData: uid ? `${uid}:${placement.code}` : undefined,
  });

  const canWatch = isReady && placement.available;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.adBadge}>
          <Text style={styles.adBadgeText}>AD</Text>
        </View>
        {placement.rewardGold > 0 && (
          <View style={styles.loadingBadge}>
            <Text style={styles.loadingBadgeText}>
              {t('caravan.ad.rewardGold', { gold: placement.rewardGold })}
            </Text>
          </View>
        )}
        {!canWatch && (
          <View style={styles.loadingBadge}>
            <Text style={styles.loadingBadgeText}>
              {isLoading ? t('caravan.ad.loading') : t('caravan.ad.comingSoon')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={[styles.iconWrapper, canWatch && styles.iconWrapperActive]}>
          <Icon name="play" size={32} color={canWatch ? COLORS.cyan : COLORS.cyan40} />
        </View>
        <View style={styles.textBlock}>
          <Text style={[styles.title, canWatch && styles.titleActive]}>
            {t('caravan.ad.title')}
          </Text>
          <Text style={styles.subtitle}>
            {placement.rewardGold > 0
              ? t('caravan.ad.subtitleGold', { gold: placement.rewardGold })
              : t('caravan.ad.subtitle')}
          </Text>
          <Text style={styles.subtitle}>
            {placement.remainingToday > 0
              ? t('caravan.ad.remaining', { remaining: placement.remainingToday })
              : t('caravan.ad.capReached')}
          </Text>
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
            <Text style={[styles.watchBtnLabel, canWatch && styles.watchBtnLabelActive]}>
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
