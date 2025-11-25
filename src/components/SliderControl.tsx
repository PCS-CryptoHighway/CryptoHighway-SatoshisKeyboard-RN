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
  step?: number;
  segments?: number;
  fillColor?: string;
  startLabel?: string;
  endLabel?: string;
  hintFormatter?: (value: number) => string;
  onChange: (nextValue: number) => void;
};

const clamp = (val: number, min: number, max: number) =>
  Math.min(Math.max(val, min), max);

const THUMB_SIZE = 8;
const TRACK_HEIGHT = 2;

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

  // --- RENK AYARLARI ---
  const activeTrackColor = fillColor ?? theme.colors.secondary; // Çubuğun dolan kısmı
  const inactiveTrackColor = theme.colors.text.muted2; // Çubuğun boş kısmı

  // İSTEK 1: Üzerinden geçince border BEYAZ olsun
  const activeDotBorder = theme.colors.onBackground;
  // Geçilmeyen border GRİ
  const inactiveDotBorder = theme.colors.text.muted2;

  // İSTEK 2: Noktanın içi her zaman SİYAH olsun (Yarım ay görüntüsünü engeller)
  const dotBackgroundColor = '#000';

  // Animasyon değerleri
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

  // Özel Track (Çubuk) Animasyonu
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
        { length: segments > 0 ? segments : 4 },
        (_, i) => (i + 1) / (segments > 0 ? segments : 4),
      ),
    [segments],
  );

  return (
    <View style={styles.rootRow}>
      <Text style={[styles.sideLabel, { color: theme.colors.text.muted2 }]}>
        {startLabel}
      </Text>

      <View style={styles.wrapper} onLayout={handleLayout}>
        {/* KATMAN 1: Arka Plan Çubuğu */}
        <View
          style={[
            styles.customTrackBackground,
            { backgroundColor: inactiveTrackColor },
          ]}
        />

        {/* KATMAN 2: Aktif Çubuk (Animasyonlu) */}
        <Animated.View
          style={[
            styles.customTrackActive,
            { backgroundColor: activeTrackColor },
            animatedTrackStyle,
          ]}
        />

        {/* KATMAN 3: Noktalar */}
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
                      backgroundColor: dotBackgroundColor, // Hep siyah
                      borderColor: passed ? activeDotBorder : inactiveDotBorder, // Border değişiyor
                    },
                  ]}
                />
              );
            })}
          </View>
        )}

        {/* KATMAN 4: Slider (Top) */}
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
              bubbleBackgroundColor: 'rgba(0,0,0,0.6)',
              heartbeatColor: activeTrackColor,
            }}
            bubble={val =>
              hintFormatter ? hintFormatter(val) : `${Math.round(val)}x`
            }
            bubbleTranslateY={-22}
            bubbleTextStyle={styles.hintLabel}
            renderThumb={() => (
              <View
                style={[
                  styles.thumb,
                  {
                    backgroundColor: activeTrackColor,
                  },
                ]}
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
    overflow: 'visible',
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
