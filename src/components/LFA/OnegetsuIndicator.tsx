import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  Text,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  interpolate,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import Circle from '../../assets/icons/circle.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { moderateScale } from '../../utils/metrics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Haptic feedback ayarları
const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedText = Animated.createAnimatedComponent(Text);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Overlay süresi
const OVERLAY_DURATION = 3700; // 3.7 saniye

// Siyah-beyaz tema renkleri
const GLOW_COLOR = '#FFFFFF';

const OnegetsuIndicator = () => {
  const isOnegetsuActive = useLFAStore(state => state.isOnegetsuActive);
  const hapticIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Overlay state
  const [showOverlay, setShowOverlay] = useState(false);
  const clickCountRef = useRef(0);
  const overlayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Overlay animasyonları
  const lineHeight = useSharedValue(0); // Dikey çizgi
  const lineOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textScale = useSharedValue(0.8);

  // Glow ring animasyonu - dışa doğru yayılan halka
  const glowScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  // İkinci glow ring - çift halka efekti
  const glow2Scale = useSharedValue(1);
  const glow2Opacity = useSharedValue(0);
  // Parlama intensity
  const glowIntensity = useSharedValue(0);
  // Hafif titreşim efekti
  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (isOnegetsuActive) {
      // İlk anında tatmin edici bir titreşim
      ReactNativeHapticFeedback.trigger('notificationSuccess', hapticOptions);

      // Her 800ms'de bir hafif titreşim - glow ring ile senkronize
      hapticIntervalRef.current = setInterval(() => {
        ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);
      }, 800);

      // Hafif titreşim - sağa sola micro shake
      shakeX.value = withRepeat(
        withSequence(
          withTiming(1.5, { duration: 40 }),
          withTiming(-1.5, { duration: 40 }),
          withTiming(1, { duration: 35 }),
          withTiming(-1, { duration: 35 }),
          withTiming(0, { duration: 30 }),
          withTiming(0, { duration: 150 }), // kısa mola
        ),
        -1,
        false,
      );

      // Birinci glow ring - dışa yayılma
      glowScale.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(2.5, { duration: 800, easing: Easing.out(Easing.cubic) }),
        ),
        -1,
        false,
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 0 }),
          withTiming(0, { duration: 800, easing: Easing.out(Easing.cubic) }),
        ),
        -1,
        false,
      );

      // İkinci glow ring - gecikmeli ikinci halka
      glow2Scale.value = withDelay(
        300,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 0 }),
            withTiming(2.2, {
              duration: 700,
              easing: Easing.out(Easing.cubic),
            }),
          ),
          -1,
          false,
        ),
      );
      glow2Opacity.value = withDelay(
        300,
        withRepeat(
          withSequence(
            withTiming(0.6, { duration: 0 }),
            withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) }),
          ),
          -1,
          false,
        ),
      );

      // Parlama intensity - neon glow efekti
      glowIntensity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 200, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.4, { duration: 300, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      // Haptic interval'i temizle
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
        hapticIntervalRef.current = null;
      }

      // Animasyonları durdur ve sıfırla
      cancelAnimation(glowScale);
      cancelAnimation(glowOpacity);
      cancelAnimation(glow2Scale);
      cancelAnimation(glow2Opacity);
      cancelAnimation(glowIntensity);
      cancelAnimation(shakeX);

      glowScale.value = 1;
      glowOpacity.value = 0;
      glow2Scale.value = 1;
      glow2Opacity.value = 0;
      glowIntensity.value = 0;
      shakeX.value = 0;
    }

    // Cleanup on unmount
    return () => {
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
      }
    };
  }, [isOnegetsuActive]);

  // Overlay'i kapatma fonksiyonu
  const closeOverlay = useCallback(() => {
    console.log('🎯 Toplam Tıklama:', clickCountRef.current);
    setShowOverlay(false);
  }, []);

  // Indicator'a tıklandığında overlay'i aç
  const handleIndicatorPress = useCallback(() => {
    if (!isOnegetsuActive) return;

    // Reset
    clickCountRef.current = 0;
    setShowOverlay(true);

    // Haptic feedback
    ReactNativeHapticFeedback.trigger('impactHeavy', hapticOptions);

    // Animasyon başlat - Katana slash! Dikey beyaz çizgi | ortada beliriyor
    lineHeight.value = 0;
    lineOpacity.value = 1;

    // Çizgi hızlı çıkıyor - slash!
    lineHeight.value = withTiming(SCREEN_HEIGHT, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });

    // Siyahlık çizgiyle birlikte geliyor
    overlayOpacity.value = 0;
    overlayOpacity.value = withDelay(
      150,
      withTiming(1, {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      }),
    );

    // Çizgi YAVAŞ YAVAŞ soluyor - anime tarzı
    lineOpacity.value = withDelay(
      400, // Çizgi biraz dursun
      withTiming(0, {
        duration: 1200, // 1.2 saniye boyunca yavaşça kaybolsun
        easing: Easing.out(Easing.quad),
      }),
    );

    // Yazı biraz gecikmeli beliriyor
    textOpacity.value = 0;
    textScale.value = 0.8;
    textOpacity.value = withDelay(
      600,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.back(1.2)) }),
    );
    textScale.value = withDelay(
      600,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.back(1.2)) }),
    );

    // 3.7 saniye sonra yavaş yavaş aç
    if (overlayTimeoutRef.current) {
      clearTimeout(overlayTimeoutRef.current);
    }
    overlayTimeoutRef.current = setTimeout(() => {
      // Kapanış animasyonu - YAVAŞ YAVAŞ açılma
      textOpacity.value = withTiming(0, { duration: 800 });
      textScale.value = withTiming(0.9, { duration: 800 });

      // Overlay yavaş yavaş açılıyor - azar azar opacity azalıyor
      overlayOpacity.value = withTiming(0, {
        duration: 1500, // 1.5 saniye boyunca yavaş yavaş açılıyor
        easing: Easing.out(Easing.quad),
      });

      // Animasyon bittikten sonra modal'ı kapat
      setTimeout(() => {
        runOnJS(closeOverlay)();
      }, 1600);
    }, OVERLAY_DURATION);
  }, [isOnegetsuActive, closeOverlay]);

  // Overlay'e tıklama - sayaç artır
  const handleOverlayPress = useCallback(() => {
    clickCountRef.current += 1;
    // Her tıklamada hafif haptic
    ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);
  }, []);

  // Ana container animasyonu - sadece titreşim
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
    opacity: isOnegetsuActive ? 1 : 0.3,
  }));

  // İç parıltı efekti - beyaz glow
  const innerGlowStyle = useAnimatedStyle(() => {
    const shadowRadius = interpolate(glowIntensity.value, [0, 1], [4, 20]);
    const bgOpacity = Math.round(glowIntensity.value * 40)
      .toString(16)
      .padStart(2, '0');
    return {
      backgroundColor: isOnegetsuActive
        ? `${GLOW_COLOR}${bgOpacity}`
        : 'transparent',
      shadowColor: GLOW_COLOR,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: glowIntensity.value * 0.9,
      shadowRadius: shadowRadius,
      elevation: isOnegetsuActive ? 10 : 0,
    };
  });

  // Birinci dış halka - beyaz
  const glowRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
    borderColor: GLOW_COLOR,
  }));

  // İkinci dış halka - beyaz
  const glowRing2Style = useAnimatedStyle(() => ({
    transform: [{ scale: glow2Scale.value }],
    opacity: glow2Opacity.value,
    borderColor: GLOW_COLOR,
  }));

  // Overlay animasyon stilleri - Dikey çizgi |
  const whiteLineStyle = useAnimatedStyle(() => ({
    height: lineHeight.value,
    opacity: lineOpacity.value,
  }));

  const blackOverlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const overlayTextStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ scale: textScale.value }],
  }));

  return (
    <>
      <Pressable onPress={handleIndicatorPress} style={styles.wrapper}>
        {/* Dış glow halkalar */}
        {isOnegetsuActive && (
          <>
            <AnimatedView style={[styles.glowRing, glowRingStyle]} />
            <AnimatedView style={[styles.glowRing, glowRing2Style]} />
          </>
        )}

        {/* Ana indicator */}
        <AnimatedView
          style={[styles.container, containerAnimatedStyle, innerGlowStyle]}
        >
          <Circle
            width={moderateScale(24)}
            height={moderateScale(24)}
            color={isOnegetsuActive ? GLOW_COLOR : undefined}
          />
        </AnimatedView>
      </Pressable>

      {/* Dimension Overlay - Tıklama Oyunu */}
      <Modal
        visible={showOverlay}
        transparent
        animationType="none"
        statusBarTranslucent
      >
        <AnimatedPressable
          style={[styles.overlayContainer, blackOverlayStyle]}
          onPress={handleOverlayPress}
        >
          {/* Işık demeti - çoklu katman */}
          {/* En dış glow - çok geniş, çok şeffaf */}
          <AnimatedView style={[styles.lineGlowOuter, whiteLineStyle]} />
          {/* Orta glow - geniş, yarı şeffaf */}
          <AnimatedView style={[styles.lineGlowMiddle, whiteLineStyle]} />
          {/* İç glow - dar, parlak */}
          <AnimatedView style={[styles.lineGlowInner, whiteLineStyle]} />
          {/* Çekirdek - en dar, beyaz */}
          <AnimatedView style={[styles.lineCore, whiteLineStyle]} />

          {/* Tıkla yazısı */}
          <AnimatedText style={[styles.overlayText, overlayTextStyle]}>
            TIKLA!{'\n'}
            <Text style={styles.overlaySubText}>
              Tıklayabildiğin kadar tıkla!
            </Text>
          </AnimatedText>
        </AnimatedPressable>
      </Modal>
    </>
  );
};

const INDICATOR_SIZE = moderateScale(40);

const styles = StyleSheet.create({
  wrapper: {
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: INDICATOR_SIZE / 2,
  },
  glowRing: {
    position: 'absolute',
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    borderRadius: INDICATOR_SIZE / 2,
    borderWidth: 2,
  },
  // Overlay styles
  overlayContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Işık demeti katmanları - alevli efekt
  lineGlowOuter: {
    position: 'absolute',
    width: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 30,
  },
  lineGlowMiddle: {
    position: 'absolute',
    width: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 15,
  },
  lineGlowInner: {
    position: 'absolute',
    width: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 6,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 15,
  },
  lineCore: {
    position: 'absolute',
    width: 3,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 20,
  },
  overlayText: {
    color: '#FFFFFF',
    fontSize: moderateScale(42),
    fontFamily: 'DMSans-Bold',
    textAlign: 'center',
    letterSpacing: 4,
  },
  overlaySubText: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-Medium',
    letterSpacing: 1,
    opacity: 0.8,
  },
});

export default OnegetsuIndicator;
