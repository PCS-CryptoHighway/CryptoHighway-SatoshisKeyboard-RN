import React, { useRef, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useConfettiStore } from '../store/confettiStore';

const ConfettiOverlay = () => {
  const confettiRef = useRef<ConfettiCannon>(null);
  const firing = useConfettiStore(state => state.firing);
  const reset = useConfettiStore(state => state.reset);

  useEffect(() => {
    if (firing) {
      confettiRef.current?.start();
    }
  }, [firing]);

  return (
    <ConfettiCannon
      ref={confettiRef}
      count={80}
      origin={{ x: -10, y: 0 }}
      autoStart={false}
      fadeOut
      explosionSpeed={350}
      fallSpeed={3000}
      colors={['#2DD4A8', '#FFD700', '#F59E0B', '#8B5CF6', '#00D9F5']}
      onAnimationEnd={reset}
      // @ts-ignore - pointerEvents not in type but supported
      containerStyle={styles.container}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    zIndex: 9999,
  },
});

export default React.memo(ConfettiOverlay);
