import React from 'react';
import { TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../utils/metrics';
import Down from '../../assets/icons/down2.svg';
const ClickerButton = () => {
  const { theme } = useTheme();
  const click = useLFAStore(state => state.click);

  return (
    <TouchableOpacity
      style={[
        styles.centerButton,
        { backgroundColor: theme.colors.onBackground + '8A' },
      ]}
      activeOpacity={0.8}
      onPress={click}
    >
      <Down
        height={verticalScale(12)}
        color={theme.colors.background}
        style={{ marginTop: verticalScale(2) }}
      />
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
