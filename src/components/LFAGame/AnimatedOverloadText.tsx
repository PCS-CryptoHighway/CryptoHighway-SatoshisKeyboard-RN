/**
 * AnimatedOverloadText - Zero re-render USD value display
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

interface AnimatedOverloadTextProps {
  overloadValue: SharedValue<number>;
  style?: StyleProp<TextStyle>;
  prefix?: string;
}

const AnimatedOverloadText: React.FC<AnimatedOverloadTextProps> = ({
  overloadValue,
  style,
  prefix = '$',
}) => {
  const animatedProps = useAnimatedProps(() => {
    const formatted = `${prefix}${overloadValue.value.toFixed(2)}`;
    return {
      text: formatted,
      defaultValue: formatted,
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

export default AnimatedOverloadText;

const styles = StyleSheet.create({
  text: {
    padding: 0,
    margin: 0,
  },
});
