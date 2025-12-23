import { Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

type FilterProps = {
  value: string;
  onChange: (value: string) => void;
  focused: boolean;
};

const Filter: React.FC<FilterProps> = ({ value, onChange, focused }) => {
  const { theme } = useTheme();
  const fontFamily = focused ? 'DMSans-Bold' : 'DMSans-Regular';
  const backgroundColor = focused
    ? theme.colors.surfaceVariant
    : theme.colors.surface;
  return (
    <Pressable
      style={[
        styles.filterContainer,
        {
          backgroundColor,
        },
      ]}
      onPress={() => onChange(value)}
    >
      <Text
        style={[
          styles.filterText,
          {
            color: theme.colors.onBackground,
            fontFamily,
          },
        ]}
      >
        {value}
      </Text>
    </Pressable>
  );
};

export default Filter;

const styles = StyleSheet.create({
  filterContainer: {
    width: verticalScale(112),
    height: horizontalScale(28),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(2),
  },
  filterText: {
    ...TYPOGRAPHY.caption,
  },
});
