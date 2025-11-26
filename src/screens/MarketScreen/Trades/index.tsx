import { useState } from 'react';
import { View } from 'react-native';
import Filter from './Filter';
import BullBear from './BullBear';
import styles from './styles';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import Spacer from '../../../components/Spacer';
import TradeCard from './TradeCard';

const Trades = () => {
  const [filter, setFilter] = useState<string>('positions');
  return (
    <View>
      {' '}
      <View style={styles.tradesHeader}>
        {' '}
        <Filter value={filter} onChange={setFilter} />{' '}
        <Spacer width={horizontalScale(10)} /> <BullBear />{' '}
      </View>{' '}
      <Spacer height={verticalScale(10)} />{' '}
      <TradeCard
        id="1"
        variant="POSITION"
        symbol="BTC / USDT"
        leverage={1}
        side="LONG"
        size="$100"
        marginUsd="$100"
        entryPrice="$100"
        currentPrice="$100"
        pnlUsd="$100"
        pnlPercent={100}
        liqPrice="$100"
      />{' '}
    </View>
  );
};
export default Trades;
