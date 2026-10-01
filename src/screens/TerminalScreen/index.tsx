import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Spacer from '../../components/Spacer';
import TerminalFilter from './components/TerminalFilter';
import MerchantContent from './Contents/MerchantContent';
import CaravanContent from './Contents/CaravanContent';
import SignalContent from './Contents/SignalContent';
import CryptoContent from './Contents/CryptoContent';
import { useTerminalStore } from './store/terminalStore';

const TerminalScreen = () => {
  const r = useRenk();
  const activeModule = useTerminalStore(state => state.activeModule);

  const content = useMemo(() => {
    switch (activeModule) {
      case 'caravan':
        return <CaravanContent />;
      case 'signal':
        return <SignalContent />;
      case 'crypto':
        return <CryptoContent />;
      case 'item':
      default:
        return <MerchantContent />;
    }
  }, [activeModule]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: r('zemin', K.black2),
        },
      ]}
    >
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
  },
  content: {
    flex: 1,
  },
});
