import React from 'react';
import { StyleSheet, Pressable } from 'react-native';
import { moderateScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import GradientText from '../../../../components/GradientText';

type FilterItemProps = {
  label: string;
  isActive: boolean;
  onPress: () => void;
};

const FilterItem = ({ label, isActive, onPress }: FilterItemProps) => {
  // Capitalize first letter
  const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);

  return (
    <Pressable
      style={[styles.container, isActive && styles.activeContainer]}
      onPress={onPress}
    >
      <GradientText
        color={['#0E7471', '#FFFFFF']}
        fontSize={moderateScale(11)}
        fontFamily="Inter-SemiBold"
      >
        {displayLabel}
      </GradientText>
    </Pressable>
  );
};

export default FilterItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeContainer: {
    backgroundColor: COLORS.surface2Active,
  },
  label: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
  },
});
