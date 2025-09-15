import { View } from 'react-native';
import SubHeader from '../../components/SubHeader';
import Caravan from './Caravan';
import React from 'react';
import Merchant from './Merchant';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

const SilkroadScreen = () => {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
      <Caravan />
      <Merchant />
    </View>
  );
};

export default SilkroadScreen;
