/**
 * OverloadButton - Long-press "Cash Out" button
 *
 * OPTIMIZED: Uses SharedValue for overload value display
 */

import React, { useCallback, useRef } from 'react';
import { StyleSheet, View, Text, Pressable, Alert } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  cancelAnimation,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTranslation } from 'react-i18next';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useLFAGameStore } from '../../store/LFA/LFA3Store';
import { useLFAAnimatedValues } from '../../contexts/LFAAnimatedContext';
import AnimatedOverloadText from './AnimatedOverloadText';
import { useLFAClaim } from '../../hook/LFA/lfa.hook';

const HOLD_DURATION = 1500;

const COLORS = {
  danger: '#FF0033',
  dangerDark: 'rgba(255, 0, 51, 0.2)',
  text: '#FFFFFF',
};

interface OverloadButtonProps {
  onOverloadComplete?: (usdEarned: number) => void;
}

const OverloadButton: React.FC<OverloadButtonProps> = ({
  onOverloadComplete,
}) => {
  const { t } = useTranslation();
  const overload = useLFAGameStore(state => state.overload);
  const combo = useLFAGameStore(state => state.combo);
  const calculateOverloadValue = useLFAGameStore(
    state => state.calculateOverloadValue,
  );

  // Backend claim mutation - invalidates wallet on success
  const { mutateAsync: claimLfa } = useLFAClaim();

  // Get SharedValue for display
  const { overloadValue, resetValues } = useLFAAnimatedValues();

  const progress = useSharedValue(0);
  const scale = useSharedValue(1);
  const holdTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isHoldingRef = useRef(false);

  const canOverload = combo > 0;

  const triggerOverload = useCallback(async () => {
    if (!canOverload) return;

    ReactNativeHapticFeedback.trigger('notificationSuccess', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });

    // Hesapla overload değerini
    const earned = calculateOverloadValue();
    const currentCombo = Math.floor(combo); // Integer olarak gönder

    if (currentCombo <= 0) return;

    try {
      // Backend'e combo gönder - cüzdana USD eklenecek ve wallet invalidate edilecek
      await claimLfa({ combo: currentCombo });

      // Local state'i resetle
      overload();

      // Reset SharedValues
      resetValues();

      if (earned > 0) {
        Alert.alert(
          t('lfa.overload.completeTitle'),
          t('lfa.overload.completeBody', { amount: earned.toFixed(2) }),
          [{ text: t('common.ok'), style: 'default' }],
        );
        onOverloadComplete?.(earned);
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('lfa.overload.claimFailed'), [
        { text: t('common.ok'), style: 'default' },
      ]);
    }
  }, [
    canOverload,
    combo,
    calculateOverloadValue,
    claimLfa,
    overload,
    resetValues,
    onOverloadComplete,
    t,
  ]);

  const handlePressIn = useCallback(() => {
    if (!canOverload) return;

    isHoldingRef.current = true;
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });

    progress.value = withTiming(1, { duration: HOLD_DURATION }, finished => {
      if (finished && isHoldingRef.current) {
        scheduleOnRN(triggerOverload);
      }
    });

    holdTimerRef.current = setInterval(() => {
      if (isHoldingRef.current) {
        ReactNativeHapticFeedback.trigger('impactLight', {
          enableVibrateFallback: true,
          ignoreAndroidSystemSettings: false,
        });
      }
    }, 300);
  }, [canOverload, progress, scale, triggerOverload]);

  const handlePressOut = useCallback(() => {
    isHoldingRef.current = false;
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });

    cancelAnimation(progress);
    progress.value = withTiming(0, { duration: 150 });

    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, [progress, scale]);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const progressOverlayStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <Animated.View style={[styles.container, buttonAnimatedStyle]}>
      <Pressable
        style={[styles.button, !canOverload && styles.buttonDisabled]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!canOverload}
      >
        <Animated.View style={[styles.progressOverlay, progressOverlayStyle]} />
        <View style={styles.buttonContent}>
          <Text style={styles.buttonIcon}>⚡</Text>
          <View style={styles.textContainer}>
            <Text style={styles.buttonLabel}>OVERLOAD</Text>
            <AnimatedOverloadText
              overloadValue={overloadValue}
              style={styles.buttonValue}
            />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default OverloadButton;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  button: {
    height: verticalScale(50),
    backgroundColor: COLORS.dangerDark,
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: COLORS.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(16),
    overflow: 'hidden',
  },
  buttonDisabled: {
    opacity: 0.4,
    borderColor: 'rgba(255, 0, 51, 0.3)',
  },
  progressOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 0, 51, 0.3)',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonIcon: {
    fontSize: moderateScale(18),
    marginRight: horizontalScale(8),
  },
  textContainer: {
    alignItems: 'flex-start',
  },
  buttonLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    color: COLORS.danger,
    letterSpacing: 1,
  },
  buttonValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    color: COLORS.text,
  },
});
