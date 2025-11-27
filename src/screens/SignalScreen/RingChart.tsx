import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { moderateScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

interface RingChartProps {
  rightProgress?: number; // 0.0 - 1.0 arası (yeşil - sağ)
  leftProgress?: number; // 0.0 - 1.0 arası (kırmızı - sol)
  label?: string; // Ortadaki text (örn: "MTPI", "LTPI")
}

const RingChart: React.FC<RingChartProps> = ({
  rightProgress = 0.0,
  leftProgress = 0.0,
  label,
}) => {
  const { theme } = useTheme();
  const size = moderateScale(100);
  const strokeWidth = moderateScale(10);
  const radius = (size - strokeWidth) / 2;
  const centerX = size / 2;
  const centerY = size / 2;

  // 0...1  -->  0...0.4
  const map01ToRing = (v: number, cap: number = 0.4): number => {
    const clamped = Math.max(0.0, Math.min(1.0, v));
    return clamped * cap;
  };

  // Progress'leri map et
  const mappedRightProgress = map01ToRing(rightProgress);
  const mappedLeftProgress = map01ToRing(leftProgress);

  // Yarım daire için arc path oluştur
  const createArcPath = (progress: number, isLeft: boolean): string => {
    if (progress === 0) return '';

    // progress: 0...0.5 (0...0.4 kullanacağız max)
    const clampedProgress = Math.max(0, Math.min(progress, 0.5));

    // Açı hesaplama: progress * 360° (0.4 = 144°, 0.5 = 180°)
    const angle = clampedProgress * 360;

    // Sağ yarım: üstten (270°) başlayıp saat yönünde
    // Sol yarım: üstten (270°) başlayıp saat yönünün tersine
    const startAngle = 270; // Üstten başla (12 yönü)
    const endAngle = isLeft ? startAngle - angle : startAngle + angle;

    // Polar koordinatları Cartesian'a çevir
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);

    // SVG Arc: largeArcFlag = angle > 180 ? 1 : 0
    const largeArcFlag = angle > 180 ? 1 : 0;
    const sweepFlag = isLeft ? 0 : 1; // Sol için counter-clockwise

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`;
  };

  // Yarım daire render et
  const halfRing = (progress: number, color: string, isLeft: boolean) => {
    const path = createArcPath(progress, isLeft);
    if (!path) return null;

    return (
      <Path
        d={path}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        fill="none"
      />
    );
  };

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {mappedLeftProgress > mappedRightProgress ? (
          <>
            {/* SAĞ YARIM (referans): tepe noktasından sağa doğru */}
            {halfRing(0.4, COLORS.surfaceDark2, false)}
            {halfRing(mappedRightProgress, COLORS.primary, false)}

            {/* SOL YARIM: tepe noktasından sola doğru */}
            {halfRing(0.4, COLORS.surfaceDark2, true)}
            {halfRing(mappedLeftProgress, COLORS.error, true)}
          </>
        ) : (
          <>
            {/* SOL YARIM: tepe noktasından sola doğru */}
            {halfRing(0.4, COLORS.surfaceDark2, true)}
            {halfRing(mappedLeftProgress, COLORS.error, true)}

            {/* SAĞ YARIM (referans): tepe noktasından sağa doğru */}
            {halfRing(0.4, COLORS.surfaceDark2, false)}
            {halfRing(mappedRightProgress, COLORS.primary, false)}
          </>
        )}
      </Svg>

      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: theme.colors.onBackground }]}>
            {label}
          </Text>
        </View>
      )}
    </View>
  );
};

export default RingChart;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
});
