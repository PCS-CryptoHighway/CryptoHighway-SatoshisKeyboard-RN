import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../sk/harf/Metin';
import { buyukHarf } from '../../sk/harf/harf';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  cancelAnimation,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTranslation } from 'react-i18next';
import { selectCombo, useLFAStore } from '../../store/LFA/LFAStore';
import { COLORS } from '../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useAzHareket } from '../../hook/useAzHareket';

// ── Value Formatter ──────────────────────────────────────────
const formatMRValue = (val: number): string => {
  if (val >= 1e15) return `🔥${Math.floor(Math.log10(val) - 11)}X`;
  if (val >= 1e12) return '🔥2X';
  if (val >= 1e9) return '🔥1X';
  if (val >= 1e6) return `🔥${Math.floor(val / 1e6)}A`;
  if (val >= 1000) return `${Math.floor(val / 1000)}X`;
  return `${Math.floor(val)}`;
};

// ── Corner Bracket ───────────────────────────────────────────
const CornerBracket = ({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
}) => {
  const isTop = position === 'tl' || position === 'tr';
  const isLeft = position === 'tl' || position === 'bl';

  return (
    <View
      style={[
        styles.cornerBracket,
        isTop ? { top: 2 } : { bottom: 2 },
        isLeft ? { left: 2 } : { right: 2 },
      ]}
    >
      {/* Horizontal line */}
      <View
        style={[
          styles.cornerLineH,
          isLeft ? { left: 0 } : { right: 0 },
          isTop ? { top: 0 } : { bottom: 0 },
        ]}
      />
      {/* Vertical line */}
      <View
        style={[
          styles.cornerLineV,
          isLeft ? { left: 0 } : { right: 0 },
          isTop ? { top: 0 } : { bottom: 0 },
        ]}
      />
    </View>
  );
};

// ── Main Component ───────────────────────────────────────────
const MRBox = () => {
  const { t } = useTranslation();
  // Combo SUNUCUDAN (`rawCombo`); faz vurgusu sunucunun Omegatsu bayrağı.
  const combo = useLFAStore(selectCombo);
  const isOnegetsuActive = useLFAStore(state => state.isOmegatsuActive);

  // Track direction
  const prevComboRef = useRef(combo);
  const direction = useMemo(() => {
    const prev = prevComboRef.current;
    prevComboRef.current = combo;
    if (combo > prev) return 'up';
    if (combo < prev) return 'down';
    return 'stable';
  }, [combo]);

  // Pulse animation
  const az = useAzHareket();
  const shadowOpacity = useSharedValue(0.1);
  const valueScale = useSharedValue(1);

  useEffect(() => {
    const intensity = isOnegetsuActive ? 0.8 : 0.2;
    const speed = isOnegetsuActive ? 1000 : 2000;

    if (az) {
      cancelAnimation(shadowOpacity);
      shadowOpacity.value = intensity;
      return;
    }

    shadowOpacity.value = withRepeat(
      withSequence(
        withTiming(intensity, {
          duration: speed / 2,
          easing: Easing.inOut(Easing.quad),
        }),
        withTiming(0.1, {
          duration: speed / 2,
          easing: Easing.inOut(Easing.quad),
        }),
      ),
      -1,
      true,
    );
  }, [az, isOnegetsuActive, shadowOpacity]);

  // Value scale on change
  useEffect(() => {
    if (combo > 0) {
      valueScale.value = withSequence(
        withTiming(0.8, { duration: 50 }),
        withSpring(1, { damping: 12, stiffness: 300 }),
      );
    }
  }, [combo, valueScale]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    shadowOpacity: shadowOpacity.value,
  }));

  const valueAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: valueScale.value }],
  }));

  const displayValue = formatMRValue(combo);

  return (
    <Animated.View
      style={[
        styles.container,
        isOnegetsuActive ? styles.containerMugetsu : styles.containerNormal,
        containerAnimatedStyle,
      ]}
    >
      {/* Corner Brackets */}
      <CornerBracket position="tl" />
      <CornerBracket position="tr" />
      <CornerBracket position="bl" />
      <CornerBracket position="br" />

      {/* Glass Reflection */}
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'transparent']}
        style={styles.glassReflection}
      />

      {/* Label */}
      <View style={styles.labelRow}>
        <Text style={styles.labelIcon}>📈</Text>
        <Text style={styles.labelText}>
          {isOnegetsuActive ? buyukHarf(t('lfa.mr.peak'), 'dil') : 'MR'}
        </Text>
      </View>

      {/* Mugetsu Laser Indicator */}
      {combo >= 5 && !isOnegetsuActive && (
        <View style={styles.laserIndicator} />
      )}

      {/* Value */}
      <Animated.View style={valueAnimatedStyle}>
        <MaskedView
          maskElement={
            <Text style={[styles.valueText, { backgroundColor: 'transparent' }]}>
              {displayValue}
            </Text>
          }
        >
          <LinearGradient
            colors={[COLORS.lfaOrange, COLORS.lfaAmber, COLORS.lfaOrange]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={[styles.valueText, { opacity: 0 }]}>
              {displayValue}
            </Text>
          </LinearGradient>
        </MaskedView>
      </Animated.View>

      {/* Direction Arrow */}
      <View style={styles.directionRow}>
        {direction === 'up' && (
          <Text style={styles.directionUp}>🔥 ↑</Text>
        )}
        {direction === 'down' && (
          <Text style={styles.directionDown}>⚡ ↓</Text>
        )}
        {direction === 'stable' && (
          <Text style={styles.directionStable}>—</Text>
        )}
      </View>
    </Animated.View>
  );
};

export default MRBox;

const styles = StyleSheet.create({
  container: {
    width: horizontalScale(280),
    alignSelf: 'center',
    borderRadius: moderateScale(8),
    padding: moderateScale(12),
    alignItems: 'center',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
    elevation: 5,
    overflow: 'hidden',
  },
  containerNormal: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  containerMugetsu: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },

  // Corner Brackets
  cornerBracket: {
    position: 'absolute',
    width: 10,
    height: 10,
  },
  cornerLineH: {
    position: 'absolute',
    width: 8,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  cornerLineV: {
    position: 'absolute',
    width: 2,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },

  // Glass
  glassReflection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    borderTopLeftRadius: moderateScale(8),
    borderTopRightRadius: moderateScale(8),
  },

  // Label
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    marginBottom: verticalScale(4),
  },
  labelIcon: {
    fontSize: moderateScale(10),
  },
  labelText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.lfaOrange,
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 1,
  },

  // Laser Indicator
  laserIndicator: {
    width: 1,
    height: verticalScale(8),
    backgroundColor: COLORS.lfaOrange,
    marginBottom: verticalScale(4),
    shadowColor: COLORS.lfaOrange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },

  // Value
  valueText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    textAlign: 'center',
  },

  // Direction
  directionRow: {
    marginTop: verticalScale(4),
  },
  directionUp: {
    fontSize: moderateScale(10),
    color: COLORS.lfaOrange,
  },
  directionDown: {
    fontSize: moderateScale(10),
    color: COLORS.lfaOrange,
  },
  directionStable: {
    fontSize: moderateScale(10),
    color: 'rgba(255,255,255,0.4)',
  },
});
