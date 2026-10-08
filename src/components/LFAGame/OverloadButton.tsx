/**
 * OverloadButton - Long-press "end the cycle" button
 *
 * KARAR 73 (RN-lfa-ws, 2026-10-08): lazer idle oyunu yerel bir döngüdür; sunucu
 * bu comboyu görmez ve sanal $ YALNIZ sunucunun LFA Ultimate ödemesidir. CH 1.3'ün
 * "cash out" formülü ((combo + yatırım × 0,5) ÷ 1000 $) ve ölü `POST lfa/claim`
 * çağrısı silindi. OVERLOAD döngüyü sıfırlar; para yazmaz, tutar göstermez.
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

const HOLD_DURATION = 1500;

const COLORS = {
  danger: '#FF0033',
  dangerDark: 'rgba(255, 0, 51, 0.2)',
  text: '#FFFFFF',
};

interface OverloadButtonProps {
  onOverloadComplete?: () => void;
}

const OverloadButton: React.FC<OverloadButtonProps> = ({
  onOverloadComplete,
}) => {
  const { t } = useTranslation();
  const overload = useLFAGameStore(state => state.overload);
  const combo = useLFAGameStore(state => state.combo);
  const { resetValues } = useLFAAnimatedValues();

  const progress = useSharedValue(0);
  const scale = useSharedValue(1);
  const holdTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isHoldingRef = useRef(false);

  const canOverload = combo > 0;

  const triggerOverload = useCallback(() => {
    if (!canOverload) return;

    ReactNativeHapticFeedback.trigger('notificationSuccess', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });

    // Yerel döngü sıfırlanır; sunucuya hiçbir şey gitmez, cüzdana hiçbir şey yazılmaz.
    if (!overload()) return;
    resetValues();

    Alert.alert(
      t('lfa.overload.completeTitle'),
      t('lfa.overload.completeBody'),
      [{ text: t('common.ok'), style: 'default' }],
    );
    onOverloadComplete?.();
  }, [canOverload, overload, resetValues, onOverloadComplete, t]);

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
            <Text style={styles.buttonValue}>{t('lfa.overload.resetHint')}</Text>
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
  textContainer: {
    alignItems: 'flex-start',
  },
  buttonIcon: {
    fontSize: moderateScale(18),
    marginRight: horizontalScale(8),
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
