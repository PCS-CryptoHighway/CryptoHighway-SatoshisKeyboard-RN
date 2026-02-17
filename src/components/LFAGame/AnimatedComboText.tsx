/**
 * AnimatedComboText - Zero re-render combo display
 *
 * Uses TextInput + useAnimatedProps trick to update text on UI thread
 * without causing React component re-renders.
 */

import React from 'react';
import { TextInput, TextStyle, StyleProp, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedProps,
  SharedValue,
} from 'react-native-reanimated';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// Format number with K, M, B suffixes - runs on UI thread
const formatNumber = (num: number): string => {
  'worklet';
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(2) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(2) + 'K';
  return Math.floor(num).toString();
};

interface AnimatedComboTextProps {
  comboValue: SharedValue<number>;
  style?: StyleProp<TextStyle>;
}

const AnimatedComboText: React.FC<AnimatedComboTextProps> = ({
  comboValue,
  style,
}) => {
  const animatedProps = useAnimatedProps(() => {
    return {
      text: formatNumber(comboValue.value),
      defaultValue: formatNumber(comboValue.value),
    };
  });

  return (
    <AnimatedTextInput
      underlineColorAndroid="transparent"
      editable={false}
      style={[styles.text, style]}
      animatedProps={animatedProps}
    />
  );
};

export default AnimatedComboText;

const styles = StyleSheet.create({
  text: {
    padding: 0,
    margin: 0,
  },
});
