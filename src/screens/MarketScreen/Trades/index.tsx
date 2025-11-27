import { useState } from 'react';
import { View } from 'react-native';
import Filter from './Filter';
import BullBear from './BullBear';
import styles from './styles';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import Spacer from '../../../components/Spacer';
import TradeCard from './TradeCard';
import TradeList from './TradeList';

const Trades = () => {
  const [filter, setFilter] = useState<'positions' | 'orders' | 'trades'>(
    'positions',
  );
  return (
    <View>
      <View style={styles.tradesHeader}>
        <Filter value={filter} onChange={setFilter} />
        <Spacer width={horizontalScale(10)} /> <BullBear />
      </View>
      <Spacer height={verticalScale(10)} />
      <TradeList filter={filter} />
    </View>
  );
};
export default Trades;
