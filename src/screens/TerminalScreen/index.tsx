import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Spacer from '../../components/Spacer';
import TerminalHeader from './components/TerminalHeader';
import TerminalFilter from './components/TerminalFilter';
import MerchantContent from './Contents/MerchantContent';
import CaravanContent from './Contents/CaravanContent';
import SignalContent from './Contents/SignalContent';
import CryptoContent from './Contents/CryptoContent';
import { useTerminalStore } from './store/terminalStore';

const TerminalScreen = () => {
  const { theme } = useTheme();
  const { top } = useSafeAreaInsets();
  const activeModule = useTerminalStore(state => state.activeModule);

  const content = useMemo(() => {
    switch (activeModule) {
      case 'caravan':
        return <CaravanContent />;
      case 'signal':
        return <SignalContent />;
      case 'crypto':
        return <CryptoContent />;
      case 'merchant':
      default:
        return <MerchantContent />;
    }
  }, [activeModule]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background2,
          paddingTop: top + verticalScale(16),
        },
      ]}
    >
      <TerminalHeader />
      <Spacer height={verticalScale(8)} />
      <TerminalFilter />
      <View style={styles.content}>{content}</View>
    </View>
  );
};

export default React.memo(TerminalScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(16),
  },
  content: {
    flex: 1,
  },
});
