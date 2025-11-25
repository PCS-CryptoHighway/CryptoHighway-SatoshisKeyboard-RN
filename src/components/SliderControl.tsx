import React, { memo, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, Text, LayoutChangeEvent } from 'react-native';
import { Slider } from 'react-native-awesome-slider';
import Animated, { useSharedValue } from 'react-native-reanimated';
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
  segments?: number; // default 4 nokta
  fillColor?: string;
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
  startLabel = '1x',
  endLabel = '1000x',
  hintFormatter,
  onChange,
}: SliderControlProps) => {
  const { theme } = useTheme();

  // Awesome slider core shared values
  const progress = useSharedValue(value);
  const minSV = useSharedValue(min);
  const maxSV = useSharedValue(max);

  // Sadece noktaları hizalamak için track genişliği
  const [trackWidth, setTrackWidth] = useState(0);

  const handleLayout = (e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  };

  // Dışarıdan value değişince slider’ı sync et
  useEffect(() => {
    progress.value = value;
  }, [value, progress]);

  useEffect(() => {
    minSV.value = min;
    maxSV.value = max;
  }, [min, max, minSV, maxSV]);

  const handleValueChange = (raw: number) => {
    const snapped = Math.round(raw / step) * step;
    const clamped = clamp(snapped, min, max);
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  const ratio = max === min ? 0 : (clamp(value, min, max) - min) / (max - min);

  // 4 nokta: 25%, 50%, 75%, 100%
  const dotFractions = useMemo(
    () =>
      Array.from(
        { length: segments > 0 ? segments : 4 },
        (_, i) =>
          // 0 yerine 1/segments'ten başlasın
          (i + 1) / (segments > 0 ? segments : 4),
      ),
    [segments],
  );

  const effectiveFillColor = fillColor ?? theme.colors.secondary;
  const baseDotBorder = theme.colors.text.muted2;

  return (
    <View style={styles.rootRow}>
      {/* Sol label */}
      <Text style={[styles.sideLabel, { color: theme.colors.text.muted2 }]}>
        {startLabel}
      </Text>

      {/* Slider + overlay dots */}
      <View style={styles.sliderWrapper} onLayout={handleLayout}>
        {/* Awesome slider: sadece track + thumb + bubble */}
        <Slider
          progress={progress}
          minimumValue={minSV}
          maximumValue={maxSV}
          step={step}
          snapToStep
          sliderHeight={2} // 2px track
          thumbWidth={8}
          theme={{
            minimumTrackTintColor: effectiveFillColor,
            maximumTrackTintColor: theme.colors.text.muted2,
            cacheTrackTintColor: theme.colors.text.muted2,
            disableMinTrackTintColor: theme.colors.text.muted2,
            bubbleBackgroundColor: 'rgba(0,0,0,0.6)',
            heartbeatColor: effectiveFillColor,
          }}
          // Bubble metni (hint)
          bubble={val =>
            hintFormatter ? hintFormatter(val) : `${Math.round(val)}x`
          }
          bubbleTranslateY={-18}
          bubbleTextStyle={styles.hintLabel}
          // Custom thumb: 8x8 küre
          renderThumb={() => (
            <View
              style={[
                styles.thumb,
                {
                  backgroundColor: effectiveFillColor,
                },
              ]}
            />
          )}
          // Tap'le de zıplamasın istiyorsan true bırak, istersen false yap
          disableTapEvent={false}
          onValueChange={handleValueChange}
        />

        {/* Dots overlay */}
        {trackWidth > 0 && (
          <View style={styles.dotsOverlay} pointerEvents="none">
            {dotFractions.map((fraction, index) => {
              const DOT_SIZE = 6;
              const left = trackWidth * fraction - DOT_SIZE / 2;
              const passed = ratio + 0.0001 >= fraction;

              return (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    {
                      left,
                      backgroundColor: passed ? effectiveFillColor : '#000',
                      borderColor: passed ? effectiveFillColor : baseDotBorder,
                    },
                  ]}
                />
              );
            })}
          </View>
        )}
      </View>

      {/* Sağ label */}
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
  sliderWrapper: {
    flex: 1,
    height: verticalScale(24),
    justifyContent: 'center',
    position: 'relative',
  },
  thumb: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  dot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1,
    top: '50%',
    marginTop: -3,
  },
  hintLabel: {
    color: '#fff',
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(10),
  },
});

export default memo(SliderControl);
