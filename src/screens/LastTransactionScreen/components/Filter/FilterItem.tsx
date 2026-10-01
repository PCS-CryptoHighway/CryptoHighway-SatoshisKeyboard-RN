import { Pressable, Text } from 'react-native';
import { Icon, IconName } from '../../../../components/Icon';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';

type FilterItemProps = {
  icon?: IconName;
  title: string;
  onPress: () => void;
  focused: boolean;
};

const FilterItem = ({ icon, title, onPress, focused }: FilterItemProps) => {
  const r = useRenk();
  const styles = useStyles();
  const color = focused ? r('vurgu', K.cyan) : r('soluk', K.white60);
  const backgroundColor = focused
    ? r('vurgu', K.cyan5, 0.05)
    : r('girdi', K.white5);
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        focused && {
          backgroundColor,
          borderWidth: 1,
          borderColor: r('vurgu', K.cyan20, 0.2),
        },
      ]}
    >
      {icon && <Icon name={icon} color={color} size={12} />}
      <Text style={[styles.title, { color }]}>{title}</Text>
    </Pressable>
  );
};

export default FilterItem;

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(9.5),
    borderRadius: moderateScale(24),
    backgroundColor: r('girdi', K.white5),
  },
  title: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
    color: r('metin', K.white),
  },
}));
