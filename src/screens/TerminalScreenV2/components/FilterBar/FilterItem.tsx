import React from 'react';
import { StyleSheet, Pressable, Text } from 'react-native';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

import { Icon, IconName } from '../../../../components/Icon';

type FilterItemProps = {
  label: string;
  icon: IconName;
  isActive: boolean;
  onPress: () => void;
};

const FilterItem = ({ label, icon, isActive, onPress }: FilterItemProps) => {
  // Capitalize first letter
  const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);

  return (
    <Pressable
      style={[styles.container, isActive && styles.activeContainer]}
      onPress={onPress}
    >
      <Icon
        name={icon}
        size={12}
        fill="none"
        color={isActive ? COLORS.cyan : COLORS.white60}
      />
      <Text style={[styles.label, isActive && styles.activeLabel]}>
        {displayLabel}
      </Text>
    </Pressable>
  );
};

export default FilterItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(28),
    flexDirection: 'row',
    gap: moderateScale(8),
  },
  activeContainer: {
    backgroundColor: COLORS.cyan10,
  },
  label: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: COLORS.white60,
  },
  activeLabel: {
    fontFamily: 'Inter-SemiBold',
    color: COLORS.cyan,
  },
});
