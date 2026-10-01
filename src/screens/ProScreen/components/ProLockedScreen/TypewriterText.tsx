import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Text, View } from 'react-native';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

// ── Constants ───────────────────────────────────────────────
const MESSAGES = [
  'PCS Warriors are fighting...',
  'The Reader on The Keyboard',
];

const TYPING_SPEED = 50;   // ms per char
const HOLD_DURATION = 1800; // ms
const ERASING_SPEED = 30;   // ms per char
const PAUSE_DURATION = 600; // ms
const BLINK_INTERVAL = 500; // ms

// ── Component ───────────────────────────────────────────────
const TypewriterText = () => {
  const styles = useStyles();
  const [displayText, setDisplayText] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);
  const messageIndexRef = useRef(0);
  const mountedRef = useRef(true);

  // Pick next message: 30% random, 70% sequential
  const pickNext = useCallback(() => {
    if (Math.random() < 0.3) {
      return Math.floor(Math.random() * MESSAGES.length);
    }
    return (messageIndexRef.current + 1) % MESSAGES.length;
  }, []);

  // Cursor blink
  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible(v => !v);
    }, BLINK_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  // Typewriter cycle
  useEffect(() => {
    mountedRef.current = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const runCycle = (msgIndex: number) => {
      const text = MESSAGES[msgIndex];
      let charIndex = 0;

      // Phase 1: TYPING
      const type = () => {
        if (!mountedRef.current) return;
        if (charIndex <= text.length) {
          setDisplayText(text.slice(0, charIndex));
          charIndex++;
          timeoutId = setTimeout(type, TYPING_SPEED);
        } else {
          // Phase 2: HOLD
          timeoutId = setTimeout(startErase, HOLD_DURATION);
        }
      };

      // Phase 3: ERASING
      let eraseIndex = text.length;
      const startErase = () => {
        if (!mountedRef.current) return;
        const erase = () => {
          if (!mountedRef.current) return;
          if (eraseIndex >= 0) {
            setDisplayText(text.slice(0, eraseIndex));
            eraseIndex--;
            timeoutId = setTimeout(erase, ERASING_SPEED);
          } else {
            // Phase 4: PAUSE then next
            timeoutId = setTimeout(() => {
              if (!mountedRef.current) return;
              const next = pickNext();
              messageIndexRef.current = next;
              runCycle(next);
            }, PAUSE_DURATION);
          }
        };
        erase();
      };

      type();
    };

    runCycle(0);

    return () => {
      mountedRef.current = false;
      clearTimeout(timeoutId);
    };
  }, [pickNext]);

  const hasText = displayText.length > 0;

  return (
    <View style={styles.container}>
      {/* Status Dots */}
      <View style={styles.dotsRow}>
        <View
          style={[
            styles.dot,
            { width: 8, height: 8, opacity: hasText ? 1.0 : 0.3 },
          ]}
        />
        <View style={[styles.dot, { width: 6, height: 6, opacity: 0.4 }]} />
        <View style={[styles.dot, { width: 4, height: 4, opacity: 0.2 }]} />
      </View>

      {/* Typewriter Row */}
      <View style={styles.textRow}>
        <Text style={styles.mainText}>{displayText}</Text>
        <Text
          style={[
            styles.cursor,
            { opacity: cursorVisible ? 1 : 0 },
          ]}
        >
          |
        </Text>
      </View>
    </View>
  );
};

export default React.memo(TypewriterText);

const useStyles = ekranStili(r => ({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 16,
  },
  dot: {
    borderRadius: 50,
    backgroundColor: r('kimlik', K.h33FFEB),
  },
  textRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 30,
  },
  mainText: {
    fontFamily: 'DMSans-Bold',
    fontSize: 22,
    color: r('metin', K.white),
    textAlign: 'center',
  },
  cursor: {
    fontFamily: 'DMSans-Light',
    fontSize: 22,
    color: r('kimlik', K.h33FFEB),
  },
}));
