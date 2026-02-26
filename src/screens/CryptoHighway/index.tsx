import { View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import React from 'react';

export default function CryptoHighwayScreen() {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
      <TimeMachine />
      <HighwayStore /> */}
    </View>
  );
}
