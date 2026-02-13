import { Pressable, Text, StyleSheet } from 'react-native';
import { Icon, IconName } from '../../../../components/Icon';
import { COLORS } from '../../../../theme/colors';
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
  const color = focused ? COLORS.cyan : COLORS.white60;
  const backgroundColor = focused ? COLORS.cyan5 : COLORS.white5;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        focused && {
          backgroundColor,
          borderWidth: 1,
          borderColor: COLORS.cyan20,
        },
      ]}
    >
      {icon && <Icon name={icon} color={color} size={12} />}
      <Text style={[styles.title, { color }]}>{title}</Text>
    </Pressable>
  );
};

export default FilterItem;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(9.5),
    borderRadius: moderateScale(24),
    backgroundColor: COLORS.white5,
  },
  title: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
    color: COLORS.white,
  },
});
