import React, { memo, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';

type SliderControlProps = {
  min: number;
  max: number;
  value: number;
  step?: number;
  segments?: number; // kaç nokta (default 4)
  fillColor?: string;
  disabled?: boolean;
  startLabel?: string;
  endLabel?: string;
  hintFormatter?: (value: number) => string;
  onChange: (nextValue: number) => void;
};

const clamp = (val: number, min: number, max: number) =>
  Math.min(Math.max(val, min), max);

const SliderControl = ({
  min,
  max,
  value,
  step = 1,
  segments = 4,
  fillColor,
  disabled = false,
  startLabel,
  endLabel,
  hintFormatter,
  onChange,
}: SliderControlProps) => {
  const { theme } = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const normalizedValue = clamp(value, min, max);
  const ratio = max === min ? 0 : (normalizedValue - min) / (max - min);
  const thumbOffset = trackWidth * ratio;

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  const updateValueFromX = (x: number) => {
    if (disabled || trackWidth === 0) return;
    const clampedX = clamp(x, 0, trackWidth);
    const percent = clampedX / trackWidth;
    const nextValue = min + percent * (max - min);
    const snapped = Math.round(nextValue / step) * step;
    onChange(Number(snapped.toFixed(6)));
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: event => {
      setIsDragging(true);
      updateValueFromX(event.nativeEvent.locationX);
    },
    onPanResponderMove: event => {
      updateValueFromX(event.nativeEvent.locationX);
    },
    onPanResponderRelease: () => setIsDragging(false),
    onPanResponderTerminate: () => setIsDragging(false),
  });

  const hint = hintFormatter
    ? hintFormatter(normalizedValue)
    : `${normalizedValue}`;

  // 4 nokta: 1/4, 2/4, 3/4, 4/4
  const dotCount = segments > 0 ? segments : 4;
  const dotPositions = Array.from(
    { length: dotCount },
    (_, i) => (i + 1) / dotCount,
  );

  return (
    <View style={styles.rootRow}>
      {/* Sol label (1x) */}
      <Text style={[styles.sideLabel, { color: theme.colors.text.muted2 }]}>
        {startLabel}
      </Text>

      {/* Bar + dots + thumb */}
      <View
        style={[styles.trackTouchable, { opacity: disabled ? 0.5 : 1 }]}
        onLayout={handleTrackLayout}
        {...panResponder.panHandlers}
      >
        {/* İnce bar (2px), boşken muted2 */}
        <View
          style={[styles.bar, { backgroundColor: theme.colors.text.muted2 }]}
        />

        {/* Dolu kısım */}
        <View
          style={[
            styles.fill,
            {
              backgroundColor: fillColor ?? theme.colors.secondary,
              width: thumbOffset,
            },
          ]}
        />

        {/* Segment noktaları: 6x6, içi siyah, 1px muted2 border */}
        {trackWidth > 0 &&
          dotPositions.map((pos, index) => {
            const DOT_SIZE = 6;
            const left = trackWidth * pos - DOT_SIZE / 2;
            return (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    left,
                    backgroundColor: '#000',
                    borderColor: theme.colors.text.muted2,
                  },
                ]}
              />
            );
          })}

        {/* Thumb: 8x8 secondary küre + sürüklerken hint */}
        <View
          style={[
            styles.thumb,
            {
              left: Math.max(0, thumbOffset - 4), // 8x8 -> yarısı 4
              backgroundColor: fillColor ?? theme.colors.secondary,
            },
          ]}
        >
          {isDragging && (
            <View style={styles.hintBubble}>
              <Text style={styles.hintLabel}>{hint}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Sağ label (1000x) */}
      <Text style={[styles.sideLabel, { color: theme.colors.text.muted2 }]}>
        {endLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  rootRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(10),
    marginHorizontal: horizontalScale(4),
  },
  // Parmağın rahat dokunabilmesi için yüksek, ama bar ortada 2px
  trackTouchable: {
    flex: 1,
    height: verticalScale(24),
    justifyContent: 'center',
    position: 'relative',
  },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 1,
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: 2,
    borderRadius: 1,
  },
  dot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1,
    top: '50%',
    marginTop: -3, // 6/2
  },
  thumb: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    top: '50%',
    marginTop: -4, // 8/2
  },
  hintBubble: {
    position: 'absolute',
    bottom: verticalScale(18),
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(12),
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  hintLabel: {
    color: '#fff',
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(10),
  },
});

export default memo(SliderControl);
