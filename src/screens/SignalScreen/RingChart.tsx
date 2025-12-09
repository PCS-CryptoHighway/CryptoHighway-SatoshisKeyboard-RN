import React, { useMemo, memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { moderateScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

interface RingChartProps {
  rightProgress?: number;
  leftProgress?: number;
  label?: string;
}

// Helper fonksiyonları component dışına alalım ki her renderda tanımlanmasın
const map01ToRing = (v: number, cap: number = 0.4): number => {
  const clamped = Math.max(0.0, Math.min(1.0, v));
  return clamped * cap;
};

const createArcPath = (
  centerX: number,
  centerY: number,
  radius: number,
  progress: number,
  isLeft: boolean,
): string => {
  if (progress === 0) return '';
  const clampedProgress = Math.max(0, Math.min(progress, 0.5));
  const angle = clampedProgress * 360;
  const startAngle = 270;
  const endAngle = isLeft ? startAngle - angle : startAngle + angle;

  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;

  const x1 = centerX + radius * Math.cos(startRad);
  const y1 = centerY + radius * Math.sin(startRad);
  const x2 = centerX + radius * Math.cos(endRad);
  const y2 = centerY + radius * Math.sin(endRad);

  const largeArcFlag = angle > 180 ? 1 : 0;
  const sweepFlag = isLeft ? 0 : 1;

  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`;
};

const RingChart: React.FC<RingChartProps> = memo(
  ({ rightProgress = 0.0, leftProgress = 0.0, label }) => {
    const { theme } = useTheme();

    // Boyut hesaplamaları sabit olduğu için useMemo'ya gerek yok ama
    // path hesaplamaları kesinlikle useMemo içinde olmalı.
    const size = moderateScale(100);
    const strokeWidth = moderateScale(10);
    const radius = (size - strokeWidth) / 2;
    const centerX = size / 2;
    const centerY = size / 2;

    // Path'leri memoize et: Sadece progress değişirse hesapla
    const paths = useMemo(() => {
      const mappedRight = map01ToRing(rightProgress);
      const mappedLeft = map01ToRing(leftProgress);

      return {
        rightPath: createArcPath(centerX, centerY, radius, mappedRight, false),
        leftPath: createArcPath(centerX, centerY, radius, mappedLeft, true),
        baseRightPath: createArcPath(centerX, centerY, radius, 0.4, false),
        baseLeftPath: createArcPath(centerX, centerY, radius, 0.4, true),
        mappedRight,
        mappedLeft,
      };
    }, [rightProgress, leftProgress, centerX, centerY, radius]);

    const renderPath = (d: string, color: string) => {
      if (!d) return null;
      return (
        <Path
          d={d}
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
          {/* Render sırası mantığı: Büyük olan üste gelsin veya highlight edilsin */}
          {paths.mappedLeft > paths.mappedRight ? (
            <>
              {renderPath(paths.baseRightPath, COLORS.surfaceDark2)}
              {renderPath(paths.rightPath, COLORS.primary)}

              {renderPath(paths.baseLeftPath, COLORS.surfaceDark2)}
              {renderPath(paths.leftPath, COLORS.error)}
            </>
          ) : (
            <>
              {renderPath(paths.baseLeftPath, COLORS.surfaceDark2)}
              {renderPath(paths.leftPath, COLORS.error)}

              {renderPath(paths.baseRightPath, COLORS.surfaceDark2)}
              {renderPath(paths.rightPath, COLORS.primary)}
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
  },
);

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
