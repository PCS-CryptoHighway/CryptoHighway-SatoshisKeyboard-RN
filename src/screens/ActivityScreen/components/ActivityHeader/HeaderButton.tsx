import { Pressable, StyleSheet } from 'react-native';
import BlurBackground from '../../../../components/BlurBackground';
import { Icon, IconName } from '../../../../components/Icon';
import { verticalScale } from '../../../../utils/metrics';

type HeaderButtonProps = {
  icon: IconName;
  onPress: () => void;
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
      <Icon name={icon} fill="none" height={18} width={18} />
      {badge}
    </Pressable>
  );

  if (!showBlur) {
    return buttonContent;
  }

  return (
    <BlurBackground
      height={verticalScale(sizeValue)}
      width={verticalScale(sizeValue)}
      borderRadius={sizeValue / 2}
      blurType="light"
      blurAmount={1}
    >
      {buttonContent}
    </BlurBackground>
  );
};

export default HeaderButton;

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
