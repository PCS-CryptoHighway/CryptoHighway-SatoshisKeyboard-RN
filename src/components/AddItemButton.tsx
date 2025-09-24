import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import React from 'react';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale } from '../utils/metrics';
import { COLORS } from '../theme/colors';
import Plus from '../assets/icons/plus.svg';

type AddItemButtonProps = {
  onPress: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

const AddItemButton: React.FC<AddItemButtonProps> = ({
  onPress,
  style,
  color,
}) => {
  const backgroundColor = color || COLORS.primary;
  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor }, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Plus
        width={verticalScale(18)}
        height={verticalScale(18)}
        color={COLORS.black}
      />
    </TouchableOpacity>
  );
};

export default AddItemButton;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(40),
    width: verticalScale(40),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: verticalScale(20),
  },
});
