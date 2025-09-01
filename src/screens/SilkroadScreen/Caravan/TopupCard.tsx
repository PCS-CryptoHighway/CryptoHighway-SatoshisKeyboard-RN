import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

type TopupCardProps = {
  currency: string;
  amount: string;
  style?: StyleProp<ViewStyle>;
};
const TopupCard: React.FC<TopupCardProps> = ({ currency, amount, style }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
        style,
      ]}
    >
      <Text style={[styles.text, { color: theme.colors.onBackground }]}>
        {amount + ' ' + currency}
      </Text>
    </View>
  );
};

export default React.memo(TopupCard);

const styles = StyleSheet.create({
  container: {
    borderRadius: moderateScale(4),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(4),
    maxWidth: horizontalScale(76),
    minWidth: horizontalScale(64),
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-Medium',
  },
});
