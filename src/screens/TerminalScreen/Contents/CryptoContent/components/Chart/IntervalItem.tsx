import React from 'react';
import { StyleSheet, Text, Pressable } from 'react-native';
import { COLORS } from '../../../../../../theme/colors';
import { moderateScale, verticalScale } from '../../../../../../utils/metrics';

type IntervalItemProps = {
  interval: string;
  focused: boolean;
  onPress: (interval: string) => void;
};

const IntervalItem = ({ interval, focused, onPress }: IntervalItemProps) => {
  return (
    <Pressable
      onPress={() => onPress(interval)}
      style={[
        styles.container,
        focused && styles.focusedContainer,
      ]}
    >
      <Text
        style={[
          styles.text,
          focused ? styles.focusedText : styles.unfocusedText,
        ]}
      >
        {interval}
      </Text>
    </Pressable>
  );
};

export default React.memo(IntervalItem);

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(3),
    paddingHorizontal: moderateScale(6),
    borderRadius: moderateScale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusedContainer: {
    backgroundColor: COLORS.cyan10, // Assuming #20FFEA1A is mapped to cyan10, if not, wait to fix colors.
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
  },
  focusedText: {
    color: COLORS.cyan,
  },
  unfocusedText: {
    color: COLORS.white60,
  },
});
