import { View } from 'react-native';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import React from 'react';
import { horizontalScale } from '../../utils/metrics';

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
