import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import WalletTitle from './components/WalletTitle';
import Spacer from '../../components/Spacer';
import Title from './components/Title';
import LfaCard from './components/LfaCard';
import SignalCard from './components/SignalCard';
import CryptoMarketCard from './components/CryptoMarketCard';

const ActivityScreen: React.FC = () => {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.content, { backgroundColor: theme.colors.background2 }]}
    >
      <WalletTitle />
      <Spacer height={verticalScale(100)} />
      <Title />
      <Spacer height={verticalScale(32)} />
      <LfaCard />
      <Spacer height={verticalScale(32)} />
      <SignalCard />
      <Spacer height={verticalScale(32)} />
      <CryptoMarketCard />
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: horizontalScale(16),
  },
});

export default ActivityScreen;
