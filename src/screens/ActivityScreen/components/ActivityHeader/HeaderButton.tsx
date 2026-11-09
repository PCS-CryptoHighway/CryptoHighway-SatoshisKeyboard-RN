import { Pressable, View } from 'react-native';

import { Icon, IconName } from '../../../../components/Icon';
import { verticalScale, dokunmaPayi } from '../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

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
  const r = useRenk();
  const styles = useStyles();
  const sizeValue = size || 36;

  const buttonContent = (
    <Pressable
      hitSlop={dokunmaPayi(verticalScale(sizeValue), verticalScale(sizeValue))}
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
        color={r('metin', K.white)}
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

const useStyles = ekranStili(r => ({
  container: {
    borderRadius: 100,
    backgroundColor: r('girdi', K.aFFFFFF_10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
}));
