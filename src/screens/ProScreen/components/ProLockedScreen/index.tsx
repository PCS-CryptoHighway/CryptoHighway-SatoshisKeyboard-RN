import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  cancelAnimation,
  withRepeat,
  withTiming,
  Easing,
  withDelay,
} from 'react-native-reanimated';
import TypewriterText from './TypewriterText';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { useAzHareket } from '../../../../hook/useAzHareket';

const { width: SW, height: SH } = Dimensions.get('window');

// Aggressive optimization: fewer columns, fewer chars
const COLUMN_COUNT = 12;
const COL_WIDTH = SW / COLUMN_COUNT;

// Character pool
const KATAKANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ';
const CHARS = KATAKANA + '0123456789$₿Ξ{}<>/=;#@&%';
const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

// ── Single Column ───────────────────────────────────────────
// KEY OPTIMIZATION: Each column is ONE <Text> with \n joined chars
// instead of 15+ separate <Text> elements = 12 views total vs 300+

interface ColProps {
  x: number;
  delay: number;
  duration: number;
  content: string;
  fontSize: number;
  opacity: number;
}

const Column = React.memo(({ x, delay, duration, content, fontSize, opacity }: ColProps) => {
  const r = useRenk();
  const az = useAzHareket();
  const translateY = useSharedValue(-SH * 0.6);

  React.useEffect(() => {
    if (az) {
      // Reduce Motion: yağmur akmaz, sütun yerinde durur.
      cancelAnimation(translateY);
      translateY.value = SH * 0.1;
      return;
    }
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(SH * 0.8, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false,
      ),
    );
  }, [az, delay, duration, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[{ position: 'absolute', left: x, width: COL_WIDTH, alignItems: 'center' }, animStyle]}>
      <Text
        style={{
          fontFamily: 'Menlo',
          fontSize,
          lineHeight: fontSize * 1.4,
          color: r('kimlik', K.h33FFEB),
          opacity,
          textAlign: 'center',
        }}
      >
        {content}
      </Text>
    </Animated.View>
  );
});

// ── Main Screen ─────────────────────────────────────────────
const ProLockedScreen = () => {
  const styles = useStyles();
  const columns = useMemo(
    () =>
      Array.from({ length: COLUMN_COUNT }, (_, i) => {
        const charCount = 6 + Math.floor(Math.random() * 7); // 6-12
        const fontSize = 11 + Math.floor(Math.random() * 4); // 11-14
        const chars = Array.from({ length: charCount }, () => randomChar());
        return {
          id: i,
          x: i * COL_WIDTH + (Math.random() * 6 - 3),
          delay: Math.random() * 5000,
          duration: 5000 + Math.random() * 7000,
          content: chars.join('\n'),
          fontSize,
          opacity: 0.15 + Math.random() * 0.45,
        };
      }),
    [],
  );

  return (
    <View style={styles.container}>
      {/* Matrix Rain: 12 Animated.View + 12 Text = 24 native views total */}
      <View style={styles.rain} pointerEvents="none" removeClippedSubviews>
        {columns.map(c => (
          <Column
            key={c.id}
            x={c.x}
            delay={c.delay}
            duration={c.duration}
            content={c.content}
            fontSize={c.fontSize}
            opacity={c.opacity}
          />
        ))}
      </View>

      {/* Radial overlay */}
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.core} />
        <View style={styles.mid} />
      </View>

      {/* Typewriter */}
      <View style={styles.center}>
        <TypewriterText />
      </View>
    </View>
  );
};

export default React.memo(ProLockedScreen);

const useStyles = ekranStili(r => ({
  container: { flex: 1, backgroundColor: r('zemin', K.dark) },
  rain: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  core: {
    position: 'absolute',
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: r('perde', K.a000000_85),
  },
  mid: {
    position: 'absolute',
    width: 600, height: 600, borderRadius: 300,
    backgroundColor: r('perde', K.a000000_40),
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
}));
