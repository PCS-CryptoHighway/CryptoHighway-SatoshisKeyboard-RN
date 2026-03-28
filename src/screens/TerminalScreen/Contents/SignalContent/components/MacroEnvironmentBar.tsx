import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop, Line } from 'react-native-svg';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import { useTheme } from '../../../../../providers/ThemeProvider/ThemeProvider';

interface MacroEnvironmentBarProps {
  value: number; // -1 to +1
  label?: string;
}

const BAR_WIDTH = horizontalScale(20);
const BAR_HEIGHT = verticalScale(80);
const CORNER_RADIUS = moderateScale(4);

const TICK_VALUES = [1.0, 0.5, 0, -0.5, -1.0];

const MacroEnvironmentBar: React.FC<MacroEnvironmentBarProps> = memo(
  ({ value, label }) => {
    const { theme } = useTheme();
    const clamped = Math.max(-1, Math.min(1, value));

    const barMetrics = useMemo(() => {
      const centerY = BAR_HEIGHT / 2;

      if (clamped >= 0) {
        const fillH = centerY * clamped;
        return {
          fillY: centerY - fillH,
          fillHeight: fillH,
          gradientId: 'macroBarPositive',
        };
      }
      const fillH = centerY * Math.abs(clamped);
      return {
        fillY: centerY,
        fillHeight: fillH,
        gradientId: 'macroBarNegative',
      };
    }, [clamped]);

    return (
      <View style={styles.container}>
        {label && (
          <Text
            style={[styles.label, { color: theme.colors.onBackground }]}
            numberOfLines={2}
          >
            {label}
          </Text>
        )}

        <View style={styles.chartRow}>
          {/* Tick labels */}
          <View style={styles.tickColumn}>
            {TICK_VALUES.map(tick => (
              <Text
                key={tick}
                style={[styles.tickText, { color: COLORS.white40 }]}
              >
                {tick.toFixed(1)}
              </Text>
            ))}
          </View>
        </View>

        {/* Bar centered in card */}
        <View
          style={[
            styles.barContainer,
            {
              backgroundColor: '#0F1F2657',
              position: 'absolute',
              bottom: verticalScale(3),
              alignSelf: 'center',
            },
          ]}
        >
          <Svg width={BAR_WIDTH} height={BAR_HEIGHT}>
            <Defs>
              <LinearGradient
                id="macroBarPositive"
                x1="0%"
                y1="100%"
                x2="0%"
                y2="0%"
              >
                <Stop
                  offset="0%"
                  stopColor={COLORS.primary}
                  stopOpacity="0.3"
                />
                <Stop
                  offset="100%"
                  stopColor={COLORS.primary}
                  stopOpacity="1"
                />
              </LinearGradient>
              <LinearGradient
                id="macroBarNegative"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <Stop
                  offset="0%"
                  stopColor={COLORS.error}
                  stopOpacity="0.3"
                />
                <Stop
                  offset="100%"
                  stopColor={COLORS.error}
                  stopOpacity="1"
                />
              </LinearGradient>
            </Defs>

            {barMetrics.fillHeight > 0 && (
              <Rect
                x={1}
                y={barMetrics.fillY}
                width={BAR_WIDTH - 2}
                height={barMetrics.fillHeight}
                rx={CORNER_RADIUS - 1}
                ry={CORNER_RADIUS - 1}
                fill={`url(#${barMetrics.gradientId})`}
              />
            )}
          </Svg>
        </View>

        {/* Tick lines centered in card */}
        {[0, 0.5, -0.5].map((v, i) => {
          const barBottom = verticalScale(2); // matches chartRow marginBottom
          const tickFromBottom = barBottom + (BAR_HEIGHT / 2) + (v * BAR_HEIGHT / 2);
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                bottom: tickFromBottom,
                alignSelf: 'center',
                width: horizontalScale(55),
                height: 0.5,
                backgroundColor: '#9AA1A430',
              }}
            />
          );
        })}
      </View>
    );
  },
);

export default MacroEnvironmentBar;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
  },
  label: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: horizontalScale(-20),
    marginBottom: verticalScale(2),
    overflow: 'visible',
  },
  tickColumn: {
    justifyContent: 'space-between',
    height: BAR_HEIGHT,
    marginRight: horizontalScale(4),
  },
  tickText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(8),
    textAlign: 'right',
  },
  barContainer: {
    width: BAR_WIDTH,
    height: BAR_HEIGHT,
    borderRadius: CORNER_RADIUS,
    overflow: 'hidden',
  },
});
