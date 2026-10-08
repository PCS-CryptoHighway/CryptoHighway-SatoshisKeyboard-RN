import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../utils/metrics';
import { Icon } from '../Icon';
import { COLORS } from '../../theme/colors';
const ClickerButton = () => {
  const { theme } = useTheme();
  // Dokunuş → `lfa:action` Normal (+1 iyimser; sunucu durumu ezer).
  const sendNormal = useLFAStore(state => state.sendNormal);

  // Glow calculation
  const buttonRadius = horizontalScale(21); // 42 / 2
  const blurRadius = 10;
  const totalRadius = buttonRadius + blurRadius;
  const size = totalRadius * 2;
  const center = size / 2;

  return (
    <View style={styles.container}>
      <Svg height={size} width={size} style={styles.glow}>
        <Defs>
          <RadialGradient
            id="grad"
            cx="50%"
            cy="50%"
            rx="50%"
            ry="50%"
            fx="50%"
            fy="50%"
            gradientUnits="userSpaceOnUse"
          >
            <Stop
              offset="0"
              stopColor={theme.colors.primaryActive}
              stopOpacity="0.3"
            />
            <Stop
              offset="1"
              stopColor={theme.colors.primaryActive}
              stopOpacity="0"
            />
          </RadialGradient>
        </Defs>
        <Circle cx={center} cy={center} r={center} fill="url(#grad)" />
      </Svg>

      <TouchableOpacity
        style={[styles.centerButton]}
        activeOpacity={0.8}
        onPress={sendNormal}
      >
        <Icon name="lfa-button" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    position: 'absolute',
  },
  centerButton: {
    height: verticalScale(42),
    width: horizontalScale(42),
    borderRadius: moderateScale(100),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.cyan,
  },
});

export default ClickerButton;
