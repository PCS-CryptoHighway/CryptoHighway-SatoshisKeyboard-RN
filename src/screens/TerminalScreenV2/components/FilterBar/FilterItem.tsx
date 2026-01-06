import React from 'react';
import { StyleSheet, Text, Pressable } from 'react-native';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';

type FilterItemProps = {
  label: string;
  isActive: boolean;
  onPress: () => void;
};

const FilterItem = ({ label, isActive, onPress }: FilterItemProps) => {
  const { theme } = useTheme();

  // Capitalize first letter
  const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);

  return (
    <Pressable
      style={[styles.container, isActive && styles.activeContainer]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.label,
          {
            color: isActive
              ? theme.colors.onBackground
              : theme.colors.text.muted,
          },
        ]}
      >
        {displayLabel}
      </Text>
    </Pressable>
  );
};

export default FilterItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(16),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeContainer: {
    backgroundColor: COLORS.surface2Active,
  },
  label: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-SemiBold',
  },
});
