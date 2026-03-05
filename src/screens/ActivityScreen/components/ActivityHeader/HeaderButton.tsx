import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, IconName } from '../../../../components/Icon';
import { verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

type HeaderButtonProps = {
  icon: IconName;
  onPress?: () => void;
  badge?: React.ReactNode;
  size?: number;
  active?: boolean;
  activeColor?: string;
  /** Whether to show blur background (default: true) */
  showBlur?: boolean;
};

const HeaderButton = ({
  icon,
  onPress,
  badge,
  size,
  active,
  activeColor,
  showBlur = true,
}: HeaderButtonProps) => {
  const sizeValue = size || 36;

  const buttonContent = (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.button,
        {
          width: verticalScale(sizeValue),
          height: verticalScale(sizeValue),
          borderRadius: sizeValue / 2,
          backgroundColor: active ? activeColor : 'transparent',
        },
      ]}
    >
      <Icon
        name={icon}
        fill="none"
        height={18}
        width={18}
        color={COLORS.white}
      />
      {badge}
    </Pressable>
  );

  if (!showBlur) {
    return buttonContent;
  }

  return (
    <View
      style={[
        {
          height: verticalScale(sizeValue),
          width: verticalScale(sizeValue),
        },
        styles.container,
      ]}
    >
      {buttonContent}
    </View>
  );
};

export default HeaderButton;

const styles = StyleSheet.create({
  container: {
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
