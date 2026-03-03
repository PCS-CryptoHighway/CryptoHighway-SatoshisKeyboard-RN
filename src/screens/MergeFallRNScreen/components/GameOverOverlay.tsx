import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { useMergeFallRNStore } from '../stores/mergeFallRNStore';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';

interface GameOverOverlayProps {
  onRestart: () => void;
}

const GameOverOverlay: React.FC<GameOverOverlayProps> = ({ onRestart }) => {
  const score = useMergeFallRNStore(s => s.score);
  const gameStatus = useMergeFallRNStore(s => s.gameStatus);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);

  useEffect(() => {
    if (gameStatus === 'gameOver') {
      opacity.value = withDelay(300, withTiming(1, { duration: 400 }));
      translateY.value = withDelay(300, withTiming(0, { duration: 400 }));
    } else {
      opacity.value = 0;
      translateY.value = 24;
    }
  }, [gameStatus, opacity, translateY]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  if (gameStatus !== 'gameOver') return null;

  return (
    <Animated.View style={[styles.overlay, containerStyle]}>
      <View style={styles.card}>
        <Text style={styles.title}>Game Over</Text>
        <Text style={styles.scoreLabel}>YOUR SCORE</Text>
        <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>

        <TouchableOpacity style={styles.button} onPress={onRestart} activeOpacity={0.8}>
          <Text style={styles.buttonText}>PLAY AGAIN</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    paddingVertical: verticalScale(32),
    paddingHorizontal: horizontalScale(40),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  title: {
    fontSize: moderateScale(28),
    fontFamily: 'DMSans-Bold',
    color: '#fff',
    marginBottom: verticalScale(20),
  },
  scoreLabel: {
    fontSize: moderateScale(11),
    fontFamily: 'DMSans-Medium',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2,
  },
  scoreValue: {
    fontSize: moderateScale(44),
    fontFamily: 'DMSans-Bold',
    color: '#f59e0b',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(28),
  },
  button: {
    backgroundColor: '#f59e0b',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(36),
    borderRadius: 50,
  },
  buttonText: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
    color: '#000',
    letterSpacing: 1,
  },
});

export default React.memo(GameOverOverlay);
