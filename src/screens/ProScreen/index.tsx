import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Spacer from '../../components/Spacer';
import ProHeader from './components/ProHeader';
import ProFilter from './components/ProFilter';
import MerchantProContent from './Contents/MerchantProContent';
import SignalProContent from './Contents/SignalProContent';
import CryptoProContent from './Contents/CryptoProContent';
import CaravanProContent from './Contents/CaravanProContent';
import { useTerminalStore } from '../TerminalScreen/store/terminalStore';

const ProScreen = () => {
  const { theme } = useTheme();
  const { top } = useSafeAreaInsets();
  const activeModule = useTerminalStore(state => state.activeModule);

  const content = useMemo(() => {
    switch (activeModule) {
      case 'signal':
        return <SignalProContent />;
      case 'crypto':
        return <CryptoProContent />;
      case 'caravan':
        return <CaravanProContent />;
      case 'merchant':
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
          paddingTop: top + verticalScale(16),
        },
      ]}
    >
      <ProHeader />
      <Spacer height={verticalScale(8)} />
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
    paddingBottom: verticalScale(16),
  },
  content: {
    flex: 1,
  },
});
