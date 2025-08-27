import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../utils/metrics';

type ButtonProps = {
  label: string;
  filled?: boolean;
  color?: [string?, string?];
  style?: [ViewStyle?, TextStyle?];
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export const Button: React.FC<ButtonProps> = ({
  label,
  filled = true,
  color,
  style = [],
  onPress,
  loading = false,
  disabled = false,
}) => {
  const { theme } = useTheme();
  const [buttonColor, textColor] = color || [];
  const [buttonStyle, textStyle] = style;

  const backgroundColor = filled
    ? buttonColor || theme.colors.primary
    : 'transparent';
  const borderColor = filled ? undefined : buttonColor || theme.colors.primary;
  const textColorFinal = filled
    ? textColor || theme.colors.onPrimary
    : textColor || theme.colors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      style={[
        styles.button,
        {
          backgroundColor,
          borderColor,
          borderWidth: filled ? 0 : 1,
          opacity: loading || disabled ? 0.6 : 1,
        },
        buttonStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={textColorFinal}
          size={moderateScale(22)}
          style={{ marginVertical: 2 }}
        />
      ) : (
        <Text
          style={[
            styles.text,
            {
              color: textColorFinal,
            },
            textStyle,
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default React.memo(Button);

const styles = StyleSheet.create({
  button: {
    width: '100%',
    borderRadius: moderateScale(8),
    height: verticalScale(60),
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: 'bold',
    fontFamily: 'montserratBold',
    fontSize: moderateScale(16),
  },
});
