import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';

const TerminalHeader = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  return (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color }]}>Terminal</Text>
      <View style={styles.iconContainer}>
        <Icon name="clock-wise" height={24} width={24} />
        <Icon name="people" height={24} width={24} />
        <Icon name="info2" height={24} width={24} />
      </View>
    </View>
  );
};

export default TerminalHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: verticalScale(60),
  },
  headerTitle: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-SemiBold',
  },
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(16),
  },
});
