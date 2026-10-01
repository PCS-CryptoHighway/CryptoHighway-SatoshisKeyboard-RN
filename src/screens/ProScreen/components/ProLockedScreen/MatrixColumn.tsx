import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

// ── Character Pool ──────────────────────────────────────────
const KATAKANA =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ';
const DIGITS = '0123456789';
const SYMBOLS = '$₿Ξ{}<>/=;#@&%';
const CHAR_POOL = KATAKANA + DIGITS + SYMBOLS;

const randomChar = () => CHAR_POOL[Math.floor(Math.random() * CHAR_POOL.length)];

// ── Types ───────────────────────────────────────────────────
interface ColumnData {
  chars: string[];
  y: number;
  speed: number;
  opacity: number;
  fontSize: number;
}

const initColumn = (screenHeight: number, offscreen = false): ColumnData => {
  const charCount = 8 + Math.floor(Math.random() * 15); // 8-22
  const fontSize = 10 + Math.floor(Math.random() * 7);   // 10-16
  return {
    chars: Array.from({ length: charCount }, () => randomChar()),
    y: offscreen
      ? -(50 + Math.random() * 250)
      : -screenHeight + Math.random() * screenHeight * 2,
    speed: 2 + Math.random() * 6, // 2-8 pt/frame
    opacity: 0.2 + Math.random() * 0.5, // 0.2-0.7
    fontSize,
  };
};

// ── Component ───────────────────────────────────────────────
interface MatrixColumnProps {
  x: number;
  screenHeight: number;
}

const MatrixColumn = ({ x, screenHeight }: MatrixColumnProps) => {
  const r = useRenk();
  const columnRef = useRef<ColumnData>(initColumn(screenHeight));
  const [, forceUpdate] = React.useState(0);
  const frameRef = useRef<number>(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const tick = () => {
      if (!mountedRef.current) return;

      const col = columnRef.current;
      // Move down
      col.y += col.speed;

      // Glitch: 50% chance to mutate a random char
      if (Math.random() < 0.5) {
        const idx = Math.floor(Math.random() * col.chars.length);
        col.chars[idx] = randomChar();
      }

      // Reset when fully off screen
      const totalHeight = col.chars.length * col.fontSize * 1.2;
      if (col.y > screenHeight + 50) {
        const newCol = initColumn(screenHeight, true);
        columnRef.current = newCol;
      }

      forceUpdate(n => n + 1);
      frameRef.current = requestAnimationFrame(tick);
    };

    // Stagger start
    const startDelay = setTimeout(() => {
      frameRef.current = requestAnimationFrame(tick);
    }, Math.random() * 1000);

    return () => {
      mountedRef.current = false;
      clearTimeout(startDelay);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [screenHeight]);

  const col = columnRef.current;
  const lineHeight = col.fontSize * 1.2;

  return (
    <View style={[styles.column, { left: x }]}>
      {col.chars.map((char, index) => {
        const charY = col.y + index * lineHeight;

        // Off-screen optimization
        if (charY < -30 || charY > screenHeight + 30) return null;

        const isHead = index === 0;
        const charOpacity = isHead
          ? 1
          : Math.max(0.05, col.opacity - index * 0.06);

        return (
          <Text
            key={index}
            style={[
              styles.char,
              {
                top: charY,
                fontSize: col.fontSize,
                lineHeight: lineHeight,
                color: isHead ? r('kimlik', K.white) : r('kimlik', K.h33FFEB),
                opacity: charOpacity,
                fontWeight: isHead ? 'bold' : '500',
              },
            ]}
          >
            {char}
          </Text>
        );
      })}
    </View>
  );
};

export default React.memo(MatrixColumn);

const styles = StyleSheet.create({
  column: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 18,
    alignItems: 'center',
  },
  char: {
    position: 'absolute',
    fontFamily: 'Menlo',
  },
});
