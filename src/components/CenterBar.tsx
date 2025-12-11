import {
  StyleSheet,
  StyleProp,
  ViewStyle,
  TouchableOpacity,
  Pressable,
  Image,
  View,
  Text,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { IMAGES } from '../constants/images';
import Down from '../assets/icons/down.svg';
import Electric from '../assets/icons/electric.svg';
import Circle from '../assets/icons/circle.svg';
import { useState } from 'react';
import { useClick } from '../hook/click.hook';

type ComboBarProps = {
  style: StyleProp<ViewStyle>;
};

const ComboBar: React.FC<ComboBarProps> = ({ style }) => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.onBackground + '1A';
  const centerButtonColor = theme.colors.onBackground;
  const { mutate: click } = useClick();
  const [combo, setCombo] = useState<number>(0);

  const handleComboBarSettings = () => {
    console.log('combo bar settings');
  };

  const handleComboClick = () => {
    if (combo % 10 === 0) {
      click();
    }
    setCombo(combo + 1);
  };

  return (
    <Pressable
      style={[
        styles.container,
        { backgroundColor, borderColor: backgroundColor },
        style,
      ]}
      onLongPress={handleComboBarSettings}
    >
      <Electric />
      <TouchableOpacity
        style={[
          styles.centerButton,
          {
            backgroundColor: centerButtonColor,
          },
        ]}
        activeOpacity={0.8}
        onPress={handleComboClick}
      >
        <Down width={horizontalScale(16)} height={horizontalScale(8)} />
      </TouchableOpacity>
      <Circle />
    </Pressable>
  );
};

export default ComboBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: verticalScale(55),
    width: horizontalScale(130),
    borderRadius: moderateScale(32),
    paddingHorizontal: horizontalScale(12),
    position: 'absolute',
    borderWidth: 0.65,
  },
  icon: {
    width: moderateScale(22),
    height: moderateScale(22),
  },
  vector: {
    width: moderateScale(36),
    height: moderateScale(36),
  },
  centerButton: {
    height: verticalScale(42),
    width: horizontalScale(42),
    borderRadius: moderateScale(100),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#fff',
  },
  comboText: {
    color: '#000',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
});
