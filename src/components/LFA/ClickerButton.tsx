import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Down from '../../assets/icons/down.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../utils/metrics';

const ClickerButton = () => {
  const { theme } = useTheme();
  const click = useLFAStore(state => state.click);

  return (
    <TouchableOpacity
      style={[
        styles.centerButton,
        { backgroundColor: theme.colors.onBackground },
      ]}
      activeOpacity={0.8}
      onPress={click}
    >
      <Down width={horizontalScale(16)} height={horizontalScale(8)} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  centerButton: {
    height: verticalScale(42),
    width: horizontalScale(42),
    borderRadius: moderateScale(100),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ClickerButton;
