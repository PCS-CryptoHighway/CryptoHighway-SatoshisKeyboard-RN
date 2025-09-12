import {
  Image,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, moderateScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import React from 'react';

type SocialButtonProps = {
  icon: any;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

const SocialButton: React.FC<SocialButtonProps> = ({
  icon,
  onPress,
  style,
}) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: theme.mode == 'light' ? COLORS.dark : COLORS.white,
        },
        style,
      ]}
      onPress={onPress}
    >
      <Image source={icon} style={styles.icon} />
    </TouchableOpacity>
  );
};

export default React.memo(SocialButton);

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    height: horizontalScale(44),
    width: horizontalScale(44),
    borderRadius: moderateScale(14),
  },
  icon: {
    height: moderateScale(25),
    width: moderateScale(25),
  },
});
