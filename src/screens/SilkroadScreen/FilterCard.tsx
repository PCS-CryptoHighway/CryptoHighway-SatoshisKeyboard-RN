import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import React from 'react';

type FilterCardProps = {
  filter: string;
  focused: boolean;
  style?: StyleProp<ViewStyle>;
  onFilter: (filter: string) => void;
};

const FilterCard: React.FC<FilterCardProps> = ({
  filter,
  focused,
  style,
  onFilter,
}) => {
  const { theme } = useTheme();
  const backgroundColor = focused
    ? theme.colors.surfaceVariant
    : theme.colors.surface;
  const fontFamily = focused ? 'DMSans-Bold' : 'DMSans-Regular';
  return (
    <TouchableOpacity
      style={[
        style,
        {
          backgroundColor,
          width: horizontalScale(92),
          height: verticalScale(24),
          justifyContent: 'center',
          alignItems: 'center',
        },
      ]}
      onPress={() => onFilter(filter)}
    >
      <Text
        style={[
          styles.filterText,
          { fontFamily, color: theme.colors.onBackground },
        ]}
      >
        {filter}
      </Text>
    </TouchableOpacity>
  );
};

export default React.memo(FilterCard);

const styles = StyleSheet.create({
  filterText: {
    ...TYPOGRAPHY.caption,
  },
});
