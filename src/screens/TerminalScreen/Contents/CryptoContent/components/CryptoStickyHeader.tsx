import React from 'react';
import { View } from 'react-native';
import Spacer from '../../../../../components/Spacer';
import Filter from '../../../../MarketScreen/Trades/Filter';
import BullBear from '../../../../MarketScreen/Trades/BullBear';
import { verticalScale } from '../../../../../utils/metrics';
import styles from '../../../../MarketScreen/styles';
import { CryptoTradeFilter } from '../types';

type CryptoStickyHeaderProps = {
  tradeFilter: CryptoTradeFilter;
  onTradeFilterChange: (filter: CryptoTradeFilter) => void;
};

const CryptoStickyHeader = ({
  tradeFilter,
  onTradeFilterChange,
}: CryptoStickyHeaderProps) => {
  return (
    <View>
      <View style={styles.tradesHeader}>
        <Filter
          value={tradeFilter}
          onChange={value => onTradeFilterChange(value as CryptoTradeFilter)}
        />
        <View style={{ flex: 1 }} />
        <BullBear />
      </View>
      <Spacer height={verticalScale(10)} />
    </View>
  );
};

export default React.memo(CryptoStickyHeader);
