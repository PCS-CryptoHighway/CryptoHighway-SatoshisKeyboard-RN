import React, { useCallback, useEffect } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { BottomSheetView } from '@gorhom/bottom-sheet';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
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
import { CrownIcon, SparkleIcon, CheckIcon, SignalIcon, TerminalIcon } from './icons';
import { FeatureItem } from './FeatureItem';
import { GlowBackground } from './GlowBackground';
import { styles } from './styles';

type Props = { id: string };

export const SubscriptionBody: React.FC<Props> = ({ id }) => {
  const {
    plans,
    activeSubscription,
    loading,
    isProcessing,
    purchase,
  } = useSubscriptionController();

  // Animations
  const headerScale = useSharedValue(0.8);
  const buttonGlow = useSharedValue(0);
  const priceScale = useSharedValue(0);

  useEffect(() => {
    headerScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    priceScale.value = withDelay(200, withSpring(1, { damping: 15 }));
    buttonGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.3, { duration: 1500 })
      ),
      -1,
      true
    );
  }, []);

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

  const isPlanActive = useCallback(
    (storeProductId: string) => {
      return activeSubscription?.storeProductId === storeProductId;
    },
    [activeSubscription],
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primaryActive} />
        <Text style={styles.loadingText}>Planlar yükleniyor...</Text>
      </View>
    );
  }

  const primaryPlan = plans[0];
  if (!primaryPlan) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Plan bulunamadı</Text>
      </View>
    );
  }

  const subscriptionPlan = primaryPlan.subscriptionPlans?.[0];
  const isActive = isPlanActive(primaryPlan.id);
  const isMock = primaryPlan?.id?.startsWith?.('mock-');
  const hasProductId = !!(primaryPlan.appleProductId || primaryPlan.googleProductId);
  const canPurchase = !isMock && hasProductId && !isActive;

  const getDurationText = (duration: string) => {
    switch (duration) {
      case 'MONTHLY':
        return 'aylık';
      case 'YEARLY':
        return 'yıllık';
      case 'LIFETIME':
        return 'ömür boyu';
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
        
        <MaskedView
          maskElement={
            <Text style={styles.heroTitle}>PREMIUM</Text>
          }
        >
          <LinearGradient
            colors={['#FFD700', '#FFA500', '#FF8C00', '#FFD700']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={[styles.heroTitle, { opacity: 0 }]}>PREMIUM</Text>
          </LinearGradient>
        </MaskedView>

        <Text style={styles.heroSubtitle}>
          Tüm premium özelliklerin kilidini aç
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
          title="Pro Sinyaller"
          description="Tüm premium sinyallere erişim"
          delay={100}
        />
        <FeatureItem
          icon={<TerminalIcon size={24} />}
          title="Terminal Al-Sat"
          description="Gerçek zamanlı trading ve bid işlemleri"
          delay={200}
        />
      </View>

      {/* Price Card */}
      <Animated.View style={[styles.priceCard, priceAnimatedStyle]}>
        <LinearGradient
          colors={['#0E7471', '#00E6CF10', '#0E7471']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.priceCardGradient}
        >
          <View style={styles.priceCardInner}>
            {isActive && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>AKTİF</Text>
              </View>
            )}
            
            <View style={styles.priceHeader}>
              <Text style={styles.planName}>
                {subscriptionPlan?.name || primaryPlan.name || 'Premium'}
              </Text>
              {subscriptionPlan?.duration && (
                <View style={styles.durationBadge}>
                  <Text style={styles.durationText}>
                    {getDurationText(subscriptionPlan.duration).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceAmount}>{primaryPlan.price || 'N/A'}</Text>
              {subscriptionPlan?.duration === 'MONTHLY' && (
                <Text style={styles.pricePeriod}>/ay</Text>
              )}
              {subscriptionPlan?.duration === 'YEARLY' && (
                <Text style={styles.pricePeriod}>/yıl</Text>
              )}
            </View>

            {primaryPlan.description && (
              <Text style={styles.planDescription} numberOfLines={2}>
                {primaryPlan.description}
              </Text>
            )}
          </View>
        </LinearGradient>
      </Animated.View>

      {/* CTA Button */}
      <Animated.View style={[styles.ctaContainer, buttonGlowStyle]}>
        <Pressable
          style={[
            styles.ctaButton,
            (isActive || isProcessing || !canPurchase) && styles.ctaButtonDisabled,
          ]}
          onPress={() => canPurchase && handlePurchase(primaryPlan.id)}
          disabled={!canPurchase || isProcessing}
        >
          <LinearGradient
            colors={
              isActive
                ? ['#32D77E', '#00E676']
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
                <CheckIcon color="#000" />
                <Text style={styles.ctaTextActive}>Aboneliğin Aktif</Text>
              </>
            ) : !canPurchase ? (
              <Text style={styles.ctaTextDisabled}>Çok Yakında</Text>
            ) : (
              <>
                <CrownIcon size={22} />
                <Text style={styles.ctaText}>Premium'a Geç</Text>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {/* Trust Indicators */}
      <View style={styles.trustSection}>
        <Text style={styles.trustText}>
          🔒 Güvenli ödeme • İstediğin zaman iptal
        </Text>
      </View>
    </BottomSheetView>
  );
};

