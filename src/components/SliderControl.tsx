import React, { memo, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  LayoutChangeEvent,
  Platform,
} from 'react-native';
import { Slider } from 'react-native-awesome-slider';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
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
  onChange: (nextValue: number) => void;
  step?: number;
  segments?: number;
  fillColor?: string;
  startLabel?: string;
  endLabel?: string;
  showHint?: boolean;
  hintFormatter?: (value: number) => string;
};

const clamp = (val: number, min: number, max: number) =>
  Math.min(Math.max(val, min), max);

const THUMB_SIZE = 10;
const TRACK_HEIGHT = 4;

const SliderControl = ({
  min,
  max,
  value,
  onChange,
  step = 1,
  segments = 4,
  fillColor,
  startLabel,
  endLabel,
  showHint = false,
  hintFormatter,
}: SliderControlProps) => {
  const { theme } = useTheme();

  const activeTrackColor = fillColor ?? theme.colors.secondary;
  const inactiveTrackColor = theme.colors.text.muted2;

  const activeDotBorder = theme.colors.onBackground;
  const inactiveDotBorder = theme.colors.text.muted2;
  const dotBackgroundColor = '#000';

  const progress = useSharedValue(value);
  const minSV = useSharedValue(min);
  const maxSV = useSharedValue(max);

  const [trackWidth, setTrackWidth] = useState(0);
  const [isSliding, setIsSliding] = useState(false);

  const handleLayout = (e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  };

  useEffect(() => {
    if (!isSliding) {
      progress.value = value;
    }
  }, [value, isSliding, progress]);

  useEffect(() => {
    minSV.value = min;
    maxSV.value = max;
  }, [min, max, minSV, maxSV]);

  const animatedTrackStyle = useAnimatedStyle(() => {
    if (trackWidth === 0) return { width: 0 };
    const currentRatio = (progress.value - min) / (max - min);
    const clampedRatio = Math.min(Math.max(currentRatio, 0), 1);
    return {
      width: trackWidth * clampedRatio,
    };
  });

  const handleValueChange = (raw: number) => {
    const snapped = Math.round(raw / step) * step;
    const clamped = clamp(snapped, min, max);
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  const ratio = max === min ? 0 : (clamp(value, min, max) - min) / (max - min);

  const dotFractions = useMemo(
    () =>
      Array.from(
        { length: segments > 0 ? segments - 1 : 3 },
        (_, i) => (i + 1) / (segments > 0 ? segments : 4),
      ),
    [segments],
  );

  return (
    <View style={styles.rootRow}>
      {startLabel && (
        <Text style={[styles.sideLabel, { color: theme.colors.text.muted2 }]}>
          {startLabel}
        </Text>
      )}

      <View style={styles.wrapper} onLayout={handleLayout}>
        <View
          style={[
            styles.customTrackBackground,
            { backgroundColor: inactiveTrackColor },
          ]}
        />

        <Animated.View
          style={[
            styles.customTrackActive,
            { backgroundColor: activeTrackColor },
            animatedTrackStyle,
          ]}
        />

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
                      backgroundColor: passed
                        ? theme.colors.onBackground
                        : dotBackgroundColor,
                      borderColor: passed ? activeDotBorder : inactiveDotBorder,
                    },
                  ]}
                />
              );
            })}
          </View>
        )}

        <View
          style={[
            styles.sliderContainer,
            {
              marginHorizontal: -THUMB_SIZE / 2,
              width: trackWidth + THUMB_SIZE,
            },
          ]}
        >
          <Slider
            progress={progress}
            minimumValue={minSV}
            maximumValue={maxSV}
            step={step}
            sliderHeight={TRACK_HEIGHT}
            thumbWidth={THUMB_SIZE}
            theme={{
              minimumTrackTintColor: 'transparent',
              maximumTrackTintColor: 'transparent',
              cacheTrackTintColor: 'transparent',
              disableMinTrackTintColor: 'transparent',
              // Arka planı gizle
              bubbleBackgroundColor: showHint
                ? 'rgba(0,0,0,0.6)'
                : 'transparent',
              // Yazıyı gizle (kütüphanenin default text rengi kalmasın)
              bubbleTextColor: showHint ? '#fff' : 'transparent',
              heartbeatColor: activeTrackColor,
            }}
            // ÇÖZÜM BURADA: undefined verirsen default çalışır, boş string dönmelisin.
            bubble={val =>
              showHint
                ? hintFormatter
                  ? hintFormatter(val)
                  : `${Math.round(val)}`
                : ''
            }
            bubbleTranslateY={-22}
            bubbleTextStyle={styles.hintLabel}
            renderThumb={() => (
              <View
                style={[styles.thumb, { backgroundColor: activeTrackColor }]}
              />
            )}
            disableTapEvent={false}
            onSlidingStart={() => setIsSliding(true)}
            onSlidingComplete={val => {
              setIsSliding(false);
              handleValueChange(val);
            }}
          />
        </View>
      </View>

      {endLabel && (
        <Text style={[styles.sideLabel, { color: theme.colors.text.muted2 }]}>
          {endLabel}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  rootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'visible',
    width: '100%',
    opacity: 0.8,
  },
  sideLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(10),
    marginHorizontal: horizontalScale(4),
  },
  wrapper: {
    flex: 1,
    height: verticalScale(24),
    justifyContent: 'center',
    position: 'relative',
    zIndex: 1,
  },
  customTrackBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    zIndex: 1,
  },
  customTrackActive: {
    position: 'absolute',
    left: 0,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    zIndex: 2,
  },
  dotsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 3,
  },
  sliderContainer: {
    zIndex: 10,
    elevation: 10,
    justifyContent: 'center',
    position: 'relative',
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
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    ...Platform.select({
      ios: {
        zIndex: 999,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 1,
      },
      android: {
        elevation: 15,
      },
    }),
  },
  hintLabel: {
    color: '#fff',
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(10),
  },
});

export default memo(SliderControl);
