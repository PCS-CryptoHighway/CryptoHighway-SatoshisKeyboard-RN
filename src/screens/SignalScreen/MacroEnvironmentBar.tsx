import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop } from 'react-native-svg';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

interface MacroEnvironmentBarProps {
  value: number; // -1 to +1
  label?: string;
}

const BAR_WIDTH = horizontalScale(24);
const BAR_HEIGHT = verticalScale(100);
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
          gradientId: 'macroPositive',
        };
      }
      const fillH = centerY * Math.abs(clamped);
      return {
        fillY: centerY,
        fillHeight: fillH,
        gradientId: 'macroNegative',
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
                style={[styles.tickText, { color: theme.colors.text.muted2 }]}
              >
                {tick.toFixed(1).replace('-0.0', '0.0')}
              </Text>
            ))}
          </View>

          {/* Bar */}
          <View
            style={[
              styles.barContainer,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <Svg width={BAR_WIDTH} height={BAR_HEIGHT}>
              <Defs>
                <LinearGradient
                  id="macroPositive"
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
                  id="macroNegative"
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
                  x={0}
                  y={barMetrics.fillY}
                  width={BAR_WIDTH}
                  height={barMetrics.fillHeight}
                  rx={CORNER_RADIUS}
                  ry={CORNER_RADIUS}
                  fill={`url(#${barMetrics.gradientId})`}
                />
              )}
            </Svg>
          </View>
        </View>
      </View>
    );
  },
);

export default MacroEnvironmentBar;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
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
  },
  tickColumn: {
    justifyContent: 'space-between',
    height: BAR_HEIGHT,
    marginRight: horizontalScale(4),
  },
  tickText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(9),
    textAlign: 'right',
  },
  barContainer: {
    width: BAR_WIDTH,
    height: BAR_HEIGHT,
    borderRadius: CORNER_RADIUS,
    overflow: 'hidden',
  },
});
