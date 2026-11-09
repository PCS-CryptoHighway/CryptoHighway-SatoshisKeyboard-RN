import React from 'react';
import { Text, Pressable } from 'react-native';
import { ekranStili } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { moderateScale, verticalScale, dokunmaPayi } from '../../../../../../utils/metrics';

type IntervalItemProps = {
  interval: string;
  focused: boolean;
  onPress: (interval: string) => void;
};

const IntervalItem = ({ interval, focused, onPress }: IntervalItemProps) => {
  const styles = useStyles();
  return (
    <Pressable
      hitSlop={dokunmaPayi(23, 28)}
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

const useStyles = ekranStili(r => ({
  container: {
    paddingVertical: verticalScale(3),
    paddingHorizontal: moderateScale(6),
    borderRadius: moderateScale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusedContainer: {
    backgroundColor: r('vurgu', K.cyan10, 0.1), // Assuming #20FFEA1A is mapped to cyan10, if not, wait to fix colors.
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
  },
  focusedText: {
    color: r('vurgu', K.cyan),
  },
  unfocusedText: {
    color: r('soluk', K.white60),
  },
}));
