import React, { useCallback, useEffect, useMemo } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { BottomSheetView } from '@gorhom/bottom-sheet';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  cancelAnimation,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  withDelay,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { COLORS } from '../../../theme/colors';
import { useSubscriptionController } from '../../../hook/subscription/useSubscriptionController';
import {
  CrownIcon,
  SparkleIcon,
  SignalIcon,
  TerminalIcon,
} from './icons';
import { FeatureItem } from './FeatureItem';
import { GlowBackground } from './GlowBackground';
import { styles } from './styles';
import { useTranslation } from 'react-i18next';
import { buyukHarfDilde } from '../../../sk/harf/harf';
import { useAzHareket } from '../../../hook/useAzHareket';

type Props = { id: string };

export const SubscriptionBody: React.FC<Props> = ({ id: _id }) => {
  const {
    plans,
    activeSubscription,
    loading,
    isProcessing,
    isRestoring,
    purchase,
    openSubscriptionManagement,
  } = useSubscriptionController();
  // Oyuncu metni uygulamanın dilinden (KARAR 52 b; RN-abonelik-dil — 1.3'te yalnız TR yazılıydı).
  const { t, i18n } = useTranslation();
  const dil: 'en' | 'tr' = (i18n.language ?? 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';

  // Animations
  const headerScale = useSharedValue(0.8);
  const az = useAzHareket();
  const buttonGlow = useSharedValue(0);
  const priceScale = useSharedValue(0);

  useEffect(() => {
    headerScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    priceScale.value = withDelay(200, withSpring(1, { damping: 15 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (az) {
      cancelAnimation(buttonGlow);
      buttonGlow.value = 1;
      return;
    }
    buttonGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.3, { duration: 1500 }),
      ),
      -1,
      true,
    );
  }, [az, buttonGlow]);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: headerScale.value }],
    opacity: headerScale.value,
  }));

  const priceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: priceScale.value }],
    opacity: priceScale.value,
  }));

  const buttonGlowStyle = useAnimatedStyle(() => ({
    shadowOpacity: interpolate(buttonGlow.value, [0, 1], [0.3, 0.8]),
  }));

  const handlePurchase = useCallback(
    async (storeProductId: string) => {
      await purchase(storeProductId);
    },
    [purchase],
  );

  // Aktif abonelik bilgilerini formatla
  const subscriptionInfo = useMemo(() => {
    if (!activeSubscription) return null;

    const expiresAt = activeSubscription.expiresAt
      ? new Date(activeSubscription.expiresAt)
      : null;

    const formatDate = (date: Date) => {
      return date.toLocaleDateString(dil === 'tr' ? 'tr-TR' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    };

    return {
      expiresAt,
      expiresAtFormatted: expiresAt ? formatDate(expiresAt) : null,
      isAutoRenewing: activeSubscription.isAutoRenewing,
      planName: activeSubscription.subscriptionPlan?.name || 'Premium',
    };
  }, [activeSubscription, dil]);

  // Kullanıcının aktif aboneliği var mı?
  const isActive = !!activeSubscription;

  if (loading || isRestoring) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primaryActive} />
        <Text style={styles.loadingText}>
          {isRestoring
            ? t('iap.subs.sheet.checking')
            : t('iap.subs.sheet.loadingPlans')}
        </Text>
      </View>
    );
  }

  const primaryPlan = plans[0];
  if (!primaryPlan) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('iap.subs.sheet.noPlan')}</Text>
      </View>
    );
  }

  // price ve currency "enrichedPlans" sayesinde içine eklenmiş olarak gelir
  const planWithPrice = primaryPlan as any;

  const hasProductId = !!primaryPlan.googleProductId;
  const canPurchase = hasProductId && !isActive;

  const getDurationText = (duration: string) => {
    switch (duration) {
      case 'MONTHLY':
      case 'YEARLY':
      case 'LIFETIME':
        return t(`iap.subs.sheet.duration.${duration}`);
      default:
        return '';
    }
  };

  return (
    <BottomSheetView style={styles.container}>
      {/* Background Glow Effect */}
      <GlowBackground />

      {/* Hero Section */}
      <Animated.View style={[styles.heroSection, headerAnimatedStyle]}>
        <View style={styles.crownContainer}>
          <CrownIcon size={56} animated />
        </View>

        <MaskedView maskElement={<Text style={styles.heroTitle}>PREMIUM</Text>}>
          <LinearGradient
            colors={['#FFD700', '#FFA500', '#FF8C00', '#FFD700']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={[styles.heroTitle, { opacity: 0 }]}>PREMIUM</Text>
          </LinearGradient>
        </MaskedView>

        <Text style={styles.heroSubtitle}>
          {isActive
            ? t('iap.subs.sheet.heroActive')
            : t('iap.subs.sheet.heroLocked')}
        </Text>

        <View style={styles.sparkleRow}>
          <SparkleIcon color="#00E6CF" size={14} />
          <SparkleIcon color="#FFD700" size={14} />
          <SparkleIcon color="#AD46FF" size={14} />
        </View>
      </Animated.View>

      {/* Features Section - Only 2 features */}
      <View style={styles.featuresSection}>
        <FeatureItem
          icon={<SignalIcon size={24} />}
          title={t('iap.subs.sheet.featureSignalTitle')}
          description={t('iap.subs.sheet.featureSignalBody')}
          delay={100}
        />
        <FeatureItem
          icon={<TerminalIcon size={24} />}
          title={t('iap.subs.sheet.featureTerminalTitle')}
          description={t('iap.subs.sheet.featureTerminalBody')}
          delay={200}
        />
      </View>

      {/* Price Card / Active Subscription Card */}
      <Animated.View style={[styles.priceCard, priceAnimatedStyle]}>
        <LinearGradient
          colors={
            isActive
              ? ['#1A5D3A', '#0D3D25', '#1A5D3A']
              : ['#0E7471', '#00E6CF10', '#0E7471']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.priceCardGradient}
        >
          <View style={styles.priceCardInner}>
            {isActive && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>{t('iap.subs.sheet.active')}</Text>
              </View>
            )}

            <View style={styles.priceHeader}>
              <Text style={styles.planName}>
                {subscriptionInfo?.planName || primaryPlan.name || 'Premium'}
              </Text>

              <View style={styles.durationBadge}>
                <Text style={styles.durationText}>
                  {buyukHarfDilde(getDurationText(primaryPlan.duration), dil)}
                </Text>
              </View>
            </View>

            {isActive ? (
              // Aktif abonelik bilgileri
              <View style={styles.priceRow}>
                <View style={{ flex: 1 }}>
                  {subscriptionInfo?.expiresAtFormatted && (
                    <Text
                      style={[
                        styles.trustText,
                        { color: '#A0A0A0', marginBottom: 4 },
                      ]}
                    >
                      {t('iap.subs.sheet.validUntil', { date: subscriptionInfo.expiresAtFormatted })}
                    </Text>
                  )}
                  <Text style={[styles.trustText, { color: '#A0A0A0' }]}>
                    {subscriptionInfo?.isAutoRenewing
                      ? t('iap.subs.sheet.autoRenewOn')
                      : t('iap.subs.sheet.autoRenewOff')}
                  </Text>
                </View>
              </View>
            ) : (
              // Satın alma fiyatı
              <>
                <View style={styles.priceRow}>
                  <Text style={styles.priceAmount}>
                    {planWithPrice.price || 'N/A'}
                  </Text>
                  {primaryPlan.duration === 'MONTHLY' && (
                    <Text style={styles.pricePeriod}>{t('iap.subs.sheet.perMonth')}</Text>
                  )}
                  {primaryPlan.duration === 'YEARLY' && (
                    <Text style={styles.pricePeriod}>{t('iap.subs.sheet.perYear')}</Text>
                  )}
                </View>

                <View style={styles.trustSection}>
                  <Text
                    style={[styles.trustText, { marginTop: 4, opacity: 0.7 }]}
                  >
                    {t('iap.subs.sheet.cancelAnytime')}
                  </Text>
                </View>
              </>
            )}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* CTA Button */}
      <Animated.View style={[styles.ctaContainer, buttonGlowStyle]}>
        <Pressable
          style={[styles.ctaButton, isProcessing && styles.ctaButtonDisabled]}
          onPress={() => {
            if (isActive) {
              openSubscriptionManagement();
            } else if (canPurchase && primaryPlan.storeProductId) {
              handlePurchase(primaryPlan.storeProductId);
            }
          }}
          disabled={isProcessing || (!isActive && !canPurchase)}
        >
          <LinearGradient
            colors={
              isActive
                ? ['#4A90D9', '#357ABD']
                : canPurchase
                ? ['#FFD700', '#FFA500', '#FF8C00']
                : ['#3A3A3A', '#2A2A2A']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            {isProcessing ? (
              <ActivityIndicator color="#000" size="small" />
            ) : isActive ? (
              <>
                <Text style={[styles.ctaText, { color: '#FFF' }]}>
                  {t('iap.subs.sheet.manage')}
                </Text>
              </>
            ) : !canPurchase ? (
              <Text style={styles.ctaTextDisabled}>{t('iap.subs.sheet.unavailable')}</Text>
            ) : (
              <>
                <CrownIcon size={22} />
                <Text style={styles.ctaText}>{t('iap.subs.sheet.goPremium')}</Text>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {/* Trust Indicators */}
      <View style={styles.trustSection}>
        <Text style={styles.trustText}>
          {isActive
            ? t('iap.subs.sheet.manageOnPlay')
            : t('iap.subs.sheet.securePayment')}
        </Text>
      </View>
    </BottomSheetView>
  );
};
