import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Spacer from '../../components/Spacer';
import ProFilter from './components/ProFilter';
import MerchantProContent from './Contents/MerchantProContent';
import SignalProContent from './Contents/SignalProContent';
import CryptoProContent from './Contents/CryptoProContent';
import CaravanProContent from './Contents/CaravanProContent';
import { useTerminalStore } from '../TerminalScreen/store/terminalStore';

const ProScreen = () => {
  const { theme } = useTheme();
  const activeModule = useTerminalStore(state => state.activeModule);

  const content = useMemo(() => {
    switch (activeModule) {
      case 'signal':
        return <SignalProContent />;
      case 'crypto':
        return <CryptoProContent />;
      case 'caravan':
        return <CaravanProContent />;
      case 'item':
      default:
        return <MerchantProContent />;
    }
  }, [activeModule]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background2,
        },
      ]}
    >
      <ProFilter />
      <View style={styles.content}>{content}</View>
    </View>
  );
};

export default React.memo(ProScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  content: {
    flex: 1,
  },
});
