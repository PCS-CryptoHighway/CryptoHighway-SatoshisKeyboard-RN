import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import useStyles from './styles';

interface TimeWheelPickerProps {
  min: number;
  max: number;
  value: number;
  label: string;
  onChange: (value: number) => void;
}

const SWIPE_THRESHOLD = 12;

const TimeWheelPicker = ({
  min,
  max,
  value,
  label,
  onChange,
}: TimeWheelPickerProps) => {
  const styles = useStyles();
  const translateY = useSharedValue(0);

  const clamp = useCallback(
    (v: number) => Math.max(min, Math.min(max, v)),
    [min, max],
  );

  const updateValue = useCallback(
    (newVal: number) => {
      onChange(clamp(newVal));
    },
    [onChange, clamp],
  );

  const prev = value > min ? value - 1 : null;
  const next = value < max ? value + 1 : null;

  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      // Clamp translation so it doesn't over-scroll
      translateY.value = Math.max(-20, Math.min(20, e.translationY));
    })
    .onEnd(e => {
      if (e.translationY > SWIPE_THRESHOLD && value > min) {
        // Swiped down → decrement (show previous)
        runOnJS(updateValue)(value - 1);
      } else if (e.translationY < -SWIPE_THRESHOLD && value < max) {
        // Swiped up → increment (show next)
        runOnJS(updateValue)(value + 1);
      }
      translateY.value = withTiming(0, { duration: 150 });
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View>
      <View style={styles.container}>
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.wheelContent, animatedStyle]}>
            <Text style={styles.itemText}>{prev !== null ? prev : ''}</Text>
            <Text style={styles.itemTextSelected}>{value}</Text>
            <Text style={styles.itemText}>{next !== null ? next : ''}</Text>
          </Animated.View>
        </GestureDetector>
      </View>
      <Text style={styles.labelText}>
        {value} {label}
      </Text>
    </View>
  );
};

export default React.memo(TimeWheelPicker);
