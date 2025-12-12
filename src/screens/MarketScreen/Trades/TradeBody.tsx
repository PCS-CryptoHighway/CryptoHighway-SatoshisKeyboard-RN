import { StyleSheet, Text, View } from 'react-native';
import { baseTradeCardStyles, InfoRow } from './BaseTradeCard';
import { horizontalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { moderateScale } from '../../../utils/metrics';
import { formatSmartPrice } from '../../../utils/formatter';

type TradeBodyProps = {
  size: string;
  marginUsd: string;
  leverage: number;
  entryPrice: string;
  closePrice: string;
  closedAt: string;
  closeReason: string;
};

export const TradeBody: React.FC<TradeBodyProps> = ({
  size,
  marginUsd,
  leverage,
  entryPrice,
  closePrice,
  closedAt,
  closeReason,
}) => {
  return (
    <View>
      <TradeUpperBody size={size} marginUsd={marginUsd} leverage={leverage} />
      <View style={baseTradeCardStyles.divider} />
      <TradeLowerBody
        entryPrice={entryPrice}
        closePrice={closePrice}
        closedAt={closedAt}
        closeReason={closeReason}
      />
    </View>
  );
};

type TradeUpperBodyProps = {
  size: string;
  marginUsd: string;
  leverage: number;
};

export const TradeUpperBody: React.FC<TradeUpperBodyProps> = ({
  size,
  marginUsd,
  leverage,
}) => {
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={'Size ' + leverage + 'X'}
        value={'$' + formatSmartPrice(size)}
      />
      {/* <Text style={styles.leverage}>
          {leverage === 1 ? 'HOLD' : `${leverage}X`}
        </Text> */}
      <InfoRow label="Net Value" value={'$' + formatSmartPrice(marginUsd)} />
    </View>
  );
};

type TradeLowerBodyProps = {
  entryPrice: string;
  closePrice: string;
  closedAt: string;
  closeReason: string;
};

export const TradeLowerBody: React.FC<TradeLowerBodyProps> = ({
  entryPrice,
  closePrice,
  closedAt,
  closeReason,
}) => {
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Entry Price" value={'$' + formatSmartPrice(entryPrice)} />
      <InfoRow label="Close Price" value={'$' + formatSmartPrice(closePrice)} />
      <InfoRow label="Close Reason" value={closeReason} />
      <InfoRow label="Closed At" value={closedAt} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  leverage: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
});
