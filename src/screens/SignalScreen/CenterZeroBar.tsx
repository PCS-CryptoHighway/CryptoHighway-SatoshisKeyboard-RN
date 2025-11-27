import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop } from 'react-native-svg';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export type BarDirection = 'left' | 'right';

interface CenterZeroBarProps {
  width: number; // örn: horizontalScale(180)
  height: number; // örn: verticalScale(20)
  amount: number; // 0...1 (ne kadar dolsun)
  direction: BarDirection; // 'right' veya 'left'
}

const CenterZeroBar: React.FC<CenterZeroBarProps> = ({
  width,
  height,
  amount,
  direction,
}) => {
  // amount'u 0-1 arasında clamp et
  const clamped = Math.max(0, Math.min(1, amount));

  // Dolu kısmın genişliği (yarı genişliğin yüzdesi)
  const fillWidth = (width / 2) * clamped;

  // Eğer doluluk yoksa hiçbir şey render etme
  if (fillWidth <= 0) return null;

  const cornerRadius = moderateScale(4);
  const centerX = width / 2;

  // Fill rect koordinatları
  const fillX = direction === 'right' ? centerX : centerX - fillWidth;

  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          {/* Right gradient: background -> primary */}
          <LinearGradient id="rightGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={COLORS.black} stopOpacity="1" />
            <Stop offset="100%" stopColor={COLORS.primary} stopOpacity="0.5" />
          </LinearGradient>

          {/* Left gradient: error -> background */}
          <LinearGradient id="leftGradient" x1="100%" y1="0%" x2="0%" y2="0%">
            <Stop offset="0%" stopColor={COLORS.error} stopOpacity="0.5" />
            <Stop offset="100%" stopColor={COLORS.black} stopOpacity="1" />
          </LinearGradient>
        </Defs>

        <Rect
          x={fillX}
          y={0}
          width={fillWidth}
          height={height}
          rx={cornerRadius}
          ry={cornerRadius}
          fill={
            direction === 'right' ? 'url(#rightGradient)' : 'url(#leftGradient)'
          }
        />
      </Svg>
    </View>
  );
};

export default CenterZeroBar;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
