import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useMergeFallRNStore } from '../stores/mergeFallRNStore';
import { moderateScale, verticalScale } from '../../../utils/metrics';

const ScorePanel: React.FC = () => {
  const score = useMergeFallRNStore(s => s.score);
  const bump = useSharedValue(1);

  useEffect(() => {
    if (score > 0) {
      bump.value = withSequence(
        withTiming(1.2, { duration: 80 }),
        withTiming(1, { duration: 120 }),
      );
    }
  }, [score, bump]);

  const scoreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bump.value }],
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.label}>SCORE</Text>
      <Animated.Text style={[styles.score, scoreStyle]}>
        {score.toLocaleString()}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  label: {
    fontSize: moderateScale(11),
    fontFamily: 'DMSans-Medium',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2,
  },
  score: {
    fontSize: moderateScale(32),
    fontFamily: 'DMSans-Bold',
    color: '#fff',
    marginTop: verticalScale(2),
  },
});

export default React.memo(ScorePanel);
