import React, { useMemo, memo } from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { horizontalScale, moderateScale, verticalScale } from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

interface RingChartProps {
  rightProgress?: number;
  leftProgress?: number;
  label?: string;
  value?: string;
  valueColor?: string;
  stateLabel?: string;
  bottomLeftLabel?: string;
  bottomRightLabel?: string;
}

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
  ({ rightProgress = 0.0, leftProgress = 0.0, label, value, valueColor, stateLabel, bottomLeftLabel, bottomRightLabel }) => {
    const r = useRenk();
    const styles = useStyles();

    const size = moderateScale(75);
    const tickPad = moderateScale(6); // padding for outward tick at top
    const svgSize = size + tickPad * 2;
    const strokeWidth = moderateScale(5);
    const radius = (size - strokeWidth) / 2;
    const centerX = svgSize / 2;
    const centerY = svgSize / 2;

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

    // Needle calculation - tapered diamond shape
    const needlePath = useMemo(() => {
      const rawValue = rightProgress > 0 ? rightProgress : -leftProgress;
      const mapped = map01ToRing(Math.abs(rawValue));
      const isRight = rawValue >= 0;
      const angle = mapped * 360;
      const needleAngle = isRight ? 270 + angle : 270 - angle;
      const needleRad = (needleAngle * Math.PI) / 180;

      // Perpendicular angle for width
      const perpRad = needleRad + Math.PI / 2;

      const frontLen = radius - moderateScale(4);  // tip reaches near arc
      const backLen = moderateScale(8);             // extends past center
      const midWidth = moderateScale(2);            // max width at center

      // Front tip (sharp point towards arc)
      const tipX = centerX + frontLen * Math.cos(needleRad);
      const tipY = centerY + frontLen * Math.sin(needleRad);

      // Back tip (sharp point behind center)
      const tailX = centerX - backLen * Math.cos(needleRad);
      const tailY = centerY - backLen * Math.sin(needleRad);

      // Side points at center (widest part)
      const leftX = centerX + midWidth * Math.cos(perpRad);
      const leftY = centerY + midWidth * Math.sin(perpRad);
      const rightX = centerX - midWidth * Math.cos(perpRad);
      const rightY = centerY - midWidth * Math.sin(perpRad);

      return `M ${tipX} ${tipY} L ${leftX} ${leftY} L ${tailX} ${tailY} L ${rightX} ${rightY} Z`;
    }, [rightProgress, leftProgress, centerX, centerY, radius]);

    // Tick marks at 0, ±0.50, ±1.00
    const ticks = useMemo(() => {
      const tickLen = moderateScale(5);
      const values = [0, 0.5, -0.5, 1.0, -1.0];
      return values.map(v => {
        const mapped = map01ToRing(Math.abs(v));
        const isRight = v >= 0;
        const angle = mapped * 360;
        const tickAngle = isRight ? 270 + angle : 270 - angle;
        const tickRad = (tickAngle * Math.PI) / 180;

        let innerR: number;
        let outerR: number;
        if (v === 0) {
          // 0 tick: both inward and outward (longer)
          innerR = radius - tickLen;
          outerR = radius + tickLen;
        } else if (Math.abs(v) === 1) {
          // ±1.00 ticks: flush with arc edge, same length
          outerR = radius + strokeWidth / 2;
          innerR = outerR - tickLen * 1.25;
        } else {
          // ±0.50 ticks: inward only
          innerR = radius - tickLen;
          outerR = radius;
        }
        return {
          x1: centerX + innerR * Math.cos(tickRad),
          y1: centerY + innerR * Math.sin(tickRad),
          x2: centerX + outerR * Math.cos(tickRad),
          y2: centerY + outerR * Math.sin(tickRad),
        };
      });
    }, [centerX, centerY, radius]);

    const trackColor = r('girdi', K.white20);
    const gainColor = r('kazanc', K.pnlPositive);
    const lossColor = r('zarar', K.error);

    const renderPath = (d: string, color: string, cap: 'round' | 'butt' = 'round') => {
      if (!d) return null;
      return (
        <Path
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap={cap}
          fill="none"
        />
      );
    };

    return (
      <View style={styles.container}>
        <Svg width={svgSize} height={svgSize}>
          {paths.mappedLeft > paths.mappedRight ? (
            <>
              {renderPath(paths.baseRightPath, trackColor, 'butt')}
              {renderPath(paths.rightPath, gainColor, 'butt')}

              {renderPath(paths.baseLeftPath, trackColor, 'butt')}
              {renderPath(paths.leftPath, lossColor, 'butt')}
            </>
          ) : (
            <>
              {renderPath(paths.baseLeftPath, trackColor, 'butt')}
              {renderPath(paths.leftPath, lossColor, 'butt')}

              {renderPath(paths.baseRightPath, trackColor, 'butt')}
              {renderPath(paths.rightPath, gainColor, 'butt')}
            </>
          )}

          {/* Tick marks at 0, -0.50, 0.50 */}
          {ticks.map((tick, i) => (
            <Line
              key={i}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke={r('soluk', K.h9AA1A4)}
              strokeWidth={moderateScale(1)}
              strokeLinecap="round"
            />
          ))}

          {/* Needle indicator - tapered diamond */}
          <Path
            d={needlePath}
            fill={r('soluk', K.hFFFFFF30)}
          />
          <Circle
            cx={centerX}
            cy={centerY}
            r={moderateScale(1.5)}
            fill={r('soluk', K.hFFFFFF30)}
          />
        </Svg>

        {label && (
          <View style={styles.labelContainer}>
            <Text style={[styles.label, { color: r('metin', K.white2) }]}>
              {label}
            </Text>
            {stateLabel && (
              <Text style={[styles.stateLabel, { color: valueColor || r('metin', K.white2) }]}>
                {stateLabel}
              </Text>
            )}
          </View>
        )}

        {/* Value at bottom gap */}
        {value && (
          <Text style={[styles.bottomValue, { color: valueColor || r('metin', K.white2) }]}>
            {value}
          </Text>
        )}

        {bottomLeftLabel && (
          <Text
            style={[
              styles.arcLabel,
              styles.arcLabelLeft,
              { color: r('soluk', K.h9AA1A4) },
            ]}
          >
            {bottomLeftLabel}
          </Text>
        )}
        {bottomRightLabel && (
          <Text
            style={[
              styles.arcLabel,
              styles.arcLabelRight,
              { color: r('soluk', K.h9AA1A4) },
            ]}
          >
            {bottomRightLabel}
          </Text>
        )}

        {/* Scale labels: -1.00 and 1.00 */}
        {bottomLeftLabel && (
          <Text style={[styles.scaleLabel, styles.scaleLabelLeft]}>
            -1.00
          </Text>
        )}
        {bottomRightLabel && (
          <Text style={[styles.scaleLabel, styles.scaleLabelRight]}>
            1.00
          </Text>
        )}
      </View>
    );
  },
);

export default RingChart;

const useStyles = ekranStili(r => ({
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
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(9),
  },
  value: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },
  stateLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(8),
    marginTop: verticalScale(1),
  },
  bottomValue: {
    position: 'absolute',
    bottom: verticalScale(-4),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    alignSelf: 'center',
  },
  arcLabel: {
    position: 'absolute',
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(7),
    bottom: verticalScale(14),
  },
  arcLabelLeft: {
    left: horizontalScale(6),
  },
  arcLabelRight: {
    right: horizontalScale(6),
  },
  scaleLabel: {
    position: 'absolute',
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(8),
    color: r('solukIkincil', K.white40),
    bottom: verticalScale(-2),
  },
  scaleLabelLeft: {
    left: horizontalScale(-2),
  },
  scaleLabelRight: {
    right: horizontalScale(-2),
  },
}));
