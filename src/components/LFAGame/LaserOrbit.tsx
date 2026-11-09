/**
 * LaserOrbit - Visual laser beams orbiting around the Core
 * Each owned laser adds a colored line emanating from the center
 */

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  cancelAnimation,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { moderateScale } from '../../utils/metrics';
import {
  useLFAGameStore,
  LASER_CONFIGS,
  LaserTier,
  selectTotalLasersOwned,
} from '../../store/LFA/LFA3Store';
import { useAzHareket } from '../../hook/useAzHareket';

const ORBIT_RADIUS = moderateScale(100); // Distance from center
const LASER_LENGTH = moderateScale(40);
const LASER_WIDTH = moderateScale(3);

interface LaserBeamProps {
  angle: number;
  color: string;
  index: number;
}

const LaserBeam: React.FC<LaserBeamProps> = ({ angle, color, index }) => {
  // Subtle pulsing animation
  const az = useAzHareket();
  const opacity = useSharedValue(0.7);

  React.useEffect(() => {
    if (az) {
      cancelAnimation(opacity);
      opacity.value = 1;
      return;
    }
    opacity.value = withRepeat(
      withTiming(1, {
        duration: 1000 + index * 100,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [az, index, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  // Calculate position based on angle
  const radians = (angle * Math.PI) / 180;
  const x = Math.cos(radians) * ORBIT_RADIUS;
  const y = Math.sin(radians) * ORBIT_RADIUS;

  return (
    <Animated.View
      style={[
        styles.laserBeam,
        {
          backgroundColor: color,
          shadowColor: color,
          transform: [
            { translateX: x },
            { translateY: y },
            { rotate: `${angle}deg` },
          ],
        },
        animatedStyle,
      ]}
    />
  );
};

interface LaserOrbitProps {
  coreSize?: number;
}

const LaserOrbit: React.FC<LaserOrbitProps> = ({ coreSize = 140 }) => {
  const ownedLasers = useLFAGameStore(state => state.ownedLasers);
  const totalLasers = useLFAGameStore(selectTotalLasersOwned);

  // Generate laser beams based on owned lasers
  const lasers = useMemo(() => {
    const beams: { angle: number; color: string; key: string }[] = [];
    let currentIndex = 0;

    // Distribute lasers evenly around the circle
    const angleStep = totalLasers > 0 ? 360 / totalLasers : 0;

    (Object.keys(ownedLasers) as unknown as LaserTier[]).forEach(tier => {
      const count = ownedLasers[tier as LaserTier];
      const color = LASER_CONFIGS[tier as LaserTier].color;

      for (let i = 0; i < count; i++) {
        beams.push({
          angle: currentIndex * angleStep,
          color,
          key: `laser-${tier}-${i}`,
        });
        currentIndex++;
      }
    });

    return beams;
  }, [ownedLasers, totalLasers]);

  if (totalLasers === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          width: coreSize + ORBIT_RADIUS * 2,
          height: coreSize + ORBIT_RADIUS * 2,
        },
      ]}
    >
      {lasers.map((laser, index) => (
        <LaserBeam
          key={laser.key}
          angle={laser.angle}
          color={laser.color}
          index={index}
        />
      ))}
    </View>
  );
};

export default LaserOrbit;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  laserBeam: {
    position: 'absolute',
    width: LASER_LENGTH,
    height: LASER_WIDTH,
    borderRadius: LASER_WIDTH / 2,
    // Glow effect
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
});
