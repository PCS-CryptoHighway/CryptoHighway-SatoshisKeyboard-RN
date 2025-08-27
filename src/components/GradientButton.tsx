import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../theme/colors';
import React from 'react';
import { TYPOGRAPHY } from '../theme/typography';
import { moderateScale, verticalScale } from '../utils/metrics';

type GradientButtonProps = {
  label: string;
  colors?: string[];
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
};

const GradientButton: React.FC<GradientButtonProps> = ({
  label,
  colors,
  onPress,
  style,
}) => {
  const { theme } = useTheme();
  const linearColors = colors ?? [theme.colors.primary, COLORS.white];
  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        colors={linearColors}
        style={[styles.container, style]}
      >
        <Text style={styles.title}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default React.memo(GradientButton);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: verticalScale(60),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.button,
    color: COLORS.surfaceDark,
    textAlign: 'center',
  },
});
