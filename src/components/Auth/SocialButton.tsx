import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, moderateScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import React from 'react';

type SocialButtonProps = {
  icon: any;
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

const SocialButton: React.FC<SocialButtonProps> = ({
  icon,
  onPress,
  style,
  label,
}) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: theme.mode === 'light' ? COLORS.dark : COLORS.white,
        },
        style,
      ]}
      onPress={onPress}
    >
      <Image source={icon} style={styles.icon} />
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
};

export default React.memo(SocialButton);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: horizontalScale(54),
    width: horizontalScale(342),
    borderRadius: moderateScale(14),
  },
  icon: {
    height: moderateScale(18),
    width: moderateScale(18),
    marginRight: horizontalScale(5),
  },
  label: {
    fontSize: moderateScale(19),
    fontFamily: 'Roboto',
    fontWeight: '500',
  },
});
