import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';
import { verticalScale } from '../../utils/metrics';
import ActivityHeader from '../../screens/ActivityScreen/components/ActivityHeader';

/**
 * GlobalHeader – replaces the old TabBarHeader.
 * Wraps ActivityHeader with safe-area insets and a consistent background.
 * Used as the `header` prop for both bottom-tab and native-stack navigators.
 */
const GlobalHeader = () => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + verticalScale(8),
          paddingBottom: verticalScale(8),
          backgroundColor: theme.colors.background,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        },
      ]}
    >
      <ActivityHeader />
    </View>
  );
};

export default React.memo(GlobalHeader);

const styles = StyleSheet.create({
  container: {},
});
