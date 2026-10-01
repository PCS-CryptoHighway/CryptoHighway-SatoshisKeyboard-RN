import React from 'react';
import { View } from 'react-native';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import Action from './Action';
import Header from './Header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import OrderSummary from './OrderSummary';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import LimitForm from './LimitForm';
import Spacer from '../../components/Spacer';
import { useTerminalStore } from '../TerminalScreen/store/terminalStore';
import { useMarketSnapshot } from '../../hook/marketplace/marketplace.hook';
const LimitOrderScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const backgroundColor = r('zemin', K.black2);
  const { goBack } = useAppNavigation();
  const { top } = useSafeAreaInsets();

  const storeLimitPrice = useTerminalStore(s => s.limitPrice);
  const setStoreLimitPrice = useTerminalStore(s => s.setLimitPrice);
  const storeSelectedPair = useTerminalStore(s => s.selectedPair);

  const { data: snapshot } = useMarketSnapshot(storeSelectedPair?.id ?? null);

  // Local state for editing
  const [localLimitPrice, setLocalLimitPrice] =
    React.useState<number>(storeLimitPrice);

  const handleSave = () => {
    setStoreLimitPrice(localLimitPrice);
    goBack();
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor, paddingTop: top, paddingBottom: verticalScale(16) },
      ]}
    >
      <View style={styles.mainContainer}>
        <Header />
        <Spacer height={verticalScale(16)} />
        <LimitForm
          limitPrice={localLimitPrice}
          onUseMarket={() => {
            const price = parseFloat(
              snapshot?.lastPrice ?? storeSelectedPair?.lastPrice ?? '0',
            );
            if (price > 0) {
              setLocalLimitPrice(price);
            }
          }}
        />
        <View style={styles.separator} />
        <OrderSummary limitPrice={localLimitPrice} />
      </View>
      <Action
        limitPrice={localLimitPrice}
        setLimitPrice={setLocalLimitPrice}
        onSave={handleSave}
      />
    </View>
  );
};

export default LimitOrderScreen;

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  separator: {
    marginVertical: verticalScale(28),
    marginHorizontal: horizontalScale(24),
    height: horizontalScale(1),
    backgroundColor: r('cizgi', K.white10),
  },
}));
