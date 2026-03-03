import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GameCanvas from './components/GameCanvas';
import ScorePanel from './components/ScorePanel';
import NextCoinIndicator from './components/NextCoinIndicator';
import GameOverOverlay from './components/GameOverOverlay';
import { useGameEngine } from './hooks/useGameEngine';
import { useDropCoin } from './hooks/useDropCoin';
import { useGameHaptics } from './hooks/useGameHaptics';
import { useMergeFallRNStore } from './stores/mergeFallRNStore';
import { BasketLayout } from './types/game.types';
import {
  BASKET_WIDTH,
  BASKET_HEIGHT,
  BASKET_LEFT,
} from './constants/gameConfig';
import styles from './styles';

// Fixed basket position — computed once for the physics engine
const BASKET_TOP_OFFSET = 160; // below safe area + header + score panel

const MergeFallRNScreen: React.FC = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { triggerDrop, triggerGameOver } = useGameHaptics();

  const resetGame = useMergeFallRNStore(s => s.resetGame);
  const setDropX = useMergeFallRNStore(s => s.setDropX);
  const dropX = useMergeFallRNStore(s => s.dropX);
  const gameStatus = useMergeFallRNStore(s => s.gameStatus);

  // Ref keeps gesture callbacks up-to-date without stale closures
  const gameStatusRef = useRef(gameStatus);
  const dropRef = useRef<(() => void) | null>(null);

  const basket: BasketLayout = useMemo(
    () => ({
      x: BASKET_LEFT,
      y: insets.top + BASKET_TOP_OFFSET,
      width: BASKET_WIDTH,
      height: BASKET_HEIGHT,
    }),
    [insets.top],
  );

  const { startLoop, stopLoop, addCoin, clearCoins } = useGameEngine(basket);
  const { drop } = useDropCoin({ basket, addCoin });

  // Keep refs in sync so gesture callbacks always see the latest values
  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);
  useEffect(() => {
    dropRef.current = drop;
  }, [drop]);

  // Clamp dropX within basket bounds accounting for coin radius
  const clampDropX = useCallback(
    (raw: number) => Math.max(BASKET_LEFT + 20, Math.min(raw, BASKET_LEFT + BASKET_WIDTH - 20)),
    [],
  );

  // ── Gestures ─────────────────────────────────────────────────────────────
  // Tap: simple press-and-release to drop at that x position
  const tapGesture = Gesture.Tap()
    .runOnJS(true)
    .onEnd(e => {
      setDropX(clampDropX(e.x));
      if (gameStatusRef.current === 'idle') {
        dropRef.current?.();
        triggerDrop();
      }
    });

  // Pan: drag left/right to aim, release to drop
  const panGesture = Gesture.Pan()
    .runOnJS(true)
    .onBegin(e => {
      setDropX(clampDropX(e.x));
    })
    .onUpdate(e => {
      setDropX(clampDropX(e.x));
    })
    .onEnd(() => {
      if (gameStatusRef.current === 'idle') {
        dropRef.current?.();
        triggerDrop();
      }
    });

  // Race: Tap wins for quick presses, Pan wins when finger moves
  const gesture = Gesture.Race(tapGesture, panGesture);

  // ── Lifecycle ──────────────────────────────────────────────────────────

  useFocusEffect(
    useCallback(() => {
      const stopFn = startLoop();
      return () => {
        stopFn?.();
        stopLoop();
      };
    }, [startLoop, stopLoop]),
  );

  useEffect(() => {
    if (gameStatus === 'gameOver') {
      triggerGameOver();
    }
  }, [gameStatus, triggerGameOver]);

  // ── Restart ────────────────────────────────────────────────────────────

  const handleRestart = useCallback(() => {
    clearCoins();
    resetGame();
    startLoop();
  }, [clearCoins, resetGame, startLoop]);

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerSide}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <ScorePanel />

        <View style={styles.headerSide}>
          <NextCoinIndicator />
        </View>
      </View>

      {/* GestureDetector wraps the entire game area — more reliable than
          a separate absoluteFill touchLayer child */}
      <GestureDetector gesture={gesture}>
        <View style={styles.gameArea}>
          <GameCanvas basket={basket} />
        </View>
      </GestureDetector>

      {/* Game over overlay */}
      <GameOverOverlay onRestart={handleRestart} />
    </View>
  );
};

export default MergeFallRNScreen;
