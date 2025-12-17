import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, Modal, Pressable, Dimensions } from 'react-native';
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
} from 'react-native-reanimated';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import Circle from '../../assets/icons/circle.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useLFASubmit } from '../../hook/LFA/lfa.hook';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { calculateMR } from './calculateMR'; // <-- YENİ IMPORT

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const OVERLAY_DURATION = 3700;
const GLOW_COLOR = '#FFFFFF';

const OnegetsuIndicator = () => {
  const isOnegetsuActive = useLFAStore(state => state.isOnegetsuActive);
  const hapticIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Submit Hook'u
  const { mutate: submitScore } = useLFASubmit();

  const [showOverlay, setShowOverlay] = useState(false);

  // Tıklama Sayacı
  const clickCountRef = useRef(0);
  // Zaman Damgaları (MR hesabı için)
  const timestampsRef = useRef<number[]>([]);

  const lineHeight = useSharedValue(0);
  const lineOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);

  const glowScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const glow2Scale = useSharedValue(1);
  const glow2Opacity = useSharedValue(0);
  const glowIntensity = useSharedValue(0);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (isOnegetsuActive) {
      ReactNativeHapticFeedback.trigger('notificationSuccess', hapticOptions);

      hapticIntervalRef.current = setInterval(() => {
        ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);
      }, 800);

      shakeX.value = withRepeat(
        withSequence(
          withTiming(1.5, { duration: 40 }),
          withTiming(-1.5, { duration: 40 }),
          withTiming(1, { duration: 35 }),
          withTiming(-1, { duration: 35 }),
          withTiming(0, { duration: 30 }),
          withTiming(0, { duration: 150 }),
        ),
        -1,
        false,
      );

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

      glowIntensity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 200, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.4, { duration: 300, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
        hapticIntervalRef.current = null;
      }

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

    return () => {
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
      }
    };
  }, [isOnegetsuActive]);

  const triggerSlash = useCallback(() => {
    cancelAnimation(lineHeight);
    cancelAnimation(lineOpacity);

    lineHeight.value = 0;
    lineOpacity.value = 1;

    lineHeight.value = withTiming(SCREEN_HEIGHT, {
      duration: 150,
      easing: Easing.out(Easing.cubic),
    });

    lineOpacity.value = withDelay(
      50,
      withTiming(0, {
        duration: 600,
        easing: Easing.out(Easing.quad),
      }),
    );
  }, []);

  const handleIndicatorPress = useCallback(() => {
    if (!isOnegetsuActive) return;

    // Resetleme işlemleri
    clickCountRef.current = 0;
    timestampsRef.current = []; // Array'i temizle

    setShowOverlay(true);

    ReactNativeHapticFeedback.trigger('impactHeavy', hapticOptions);

    triggerSlash();

    overlayOpacity.value = 1;
    overlayOpacity.value = withTiming(0, {
      duration: OVERLAY_DURATION,
      easing: Easing.linear,
    });

    // Oyun bittiğinde çalışacak kısım
    setTimeout(() => {
      setShowOverlay(false);

      // Eğer kullanıcı hiç tıklamazsa boş yere istek atma
      if (clickCountRef.current > 0) {
        // 1. MR Hesapla
        const calculatedMR = calculateMR(timestampsRef.current);

        // 2. Score ve MR ile birlikte sunucuya gönder
        submitScore({
          score: clickCountRef.current,
          mr: calculatedMR,
        });
      }
    }, OVERLAY_DURATION);
  }, [isOnegetsuActive, triggerSlash, submitScore]);

  const handleOverlayPress = useCallback(() => {
    // 1. Tıklamayı say
    clickCountRef.current += 1;

    // 2. Zaman damgasını kaydet
    timestampsRef.current.push(Date.now());

    ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);
    triggerSlash();
  }, [triggerSlash]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
    opacity: isOnegetsuActive ? 1 : 0.3,
  }));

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

  const glowRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
    borderColor: GLOW_COLOR,
  }));

  const glowRing2Style = useAnimatedStyle(() => ({
    transform: [{ scale: glow2Scale.value }],
    opacity: glow2Opacity.value,
    borderColor: GLOW_COLOR,
  }));

  const whiteLineStyle = useAnimatedStyle(() => ({
    height: lineHeight.value,
    opacity: lineOpacity.value,
  }));

  const blackOverlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  return (
    <>
      <Pressable onPress={handleIndicatorPress} style={styles.wrapper}>
        {isOnegetsuActive && (
          <>
            <AnimatedView style={[styles.glowRing, glowRingStyle]} />
            <AnimatedView style={[styles.glowRing, glowRing2Style]} />
          </>
        )}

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
          <View style={StyleSheet.absoluteFillObject}>
            <View style={styles.centerLines}>
              <AnimatedView style={[styles.lineGlowOuter, whiteLineStyle]} />
              <AnimatedView style={[styles.lineGlowMiddle, whiteLineStyle]} />
              <AnimatedView style={[styles.lineGlowInner, whiteLineStyle]} />
              <AnimatedView style={[styles.lineCore, whiteLineStyle]} />
            </View>
          </View>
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
  overlayContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerLines: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lineGlowOuter: {
    position: 'absolute',
    width: verticalScale(60),
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 100,
  },
  lineGlowMiddle: {
    position: 'absolute',
    width: verticalScale(30),
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 100,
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
});

export default OnegetsuIndicator;
