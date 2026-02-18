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
import { Icon } from '../Icon';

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
  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: COLORS.white5,
        },
        style,
      ]}
      onPress={onPress}
    >
      <Icon name={icon} size={20} />
    </TouchableOpacity>
  );
};

export default React.memo(SocialButton);

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    height: horizontalScale(52),
    width: horizontalScale(52),
    borderRadius: 100,
  },
  icon: {
    height: moderateScale(20),
    width: moderateScale(20),
  },
});
