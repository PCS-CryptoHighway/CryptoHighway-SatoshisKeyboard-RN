import React from 'react';
import { View, StyleSheet } from 'react-native';
import Circle from '../../assets/icons/circle.svg';
import { useLFAStore } from '../../store/LFA/LFAStore';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { moderateScale } from '../../utils/metrics';

const OnegetsuIndicator = () => {
  const { theme } = useTheme();
  const isOnegetsuActive = useLFAStore(state => state.isOnegetsuActive);

  const activeStyle = isOnegetsuActive
    ? {
        opacity: 1,
        backgroundColor: theme.colors.primary + '33',
        borderRadius: 50,
      }
    : { opacity: 0.3 };

  return (
    <View style={[styles.container, activeStyle]}>
      <Circle
        width={moderateScale(24)}
        height={moderateScale(24)}
        color={isOnegetsuActive ? theme.colors.primary : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default OnegetsuIndicator;
