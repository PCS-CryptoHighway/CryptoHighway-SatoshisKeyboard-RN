import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop } from 'react-native-svg';
import { moderateScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export type BarDirection = 'left' | 'right';

interface CenterZeroBarProps {
  width: number;
  height: number;
  amount: number;
  direction: BarDirection;
}

const CenterZeroBar: React.FC<CenterZeroBarProps> = memo(
  ({ width, height, amount, direction }) => {
    const clamped = Math.max(0, Math.min(1, amount));
    const fillWidth = (width / 2) * clamped;

    if (fillWidth <= 0) return null;

    const cornerRadius = moderateScale(4);
    const centerX = width / 2;
    const fillX = direction === 'right' ? centerX : centerX - fillWidth;

    // Gradient ID'leri sabit string kullanıldığı için, aynı ekranda
    // farklı renklerde CenterZeroBar olursa çakışma olabilir.
    // Şu an renkler sabit olduğu için sorun yok ama aklında olsun.
    const fillUrl =
      direction === 'right' ? 'url(#rightGradient)' : 'url(#leftGradient)';

    return (
      <View style={[styles.container, { width, height }]} pointerEvents="none">
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient
              id="rightGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <Stop offset="0%" stopColor={COLORS.black} stopOpacity="1" />
              <Stop
                offset="100%"
                stopColor={COLORS.primary}
                stopOpacity="0.5"
              />
            </LinearGradient>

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
            fill={fillUrl}
          />
        </Svg>
      </View>
    );
  },
);

export default CenterZeroBar;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
