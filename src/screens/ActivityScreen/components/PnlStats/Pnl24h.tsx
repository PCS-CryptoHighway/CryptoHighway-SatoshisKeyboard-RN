import { Text, View } from 'react-native';
import { COLORS } from '../../../../theme/colors';
import { moderateScale } from '../../../../utils/metrics';

interface Pnl24hProps {
  percentage: number;
}

const Pnl24h = ({ percentage }: Pnl24hProps) => {
  const isPositive = percentage > 0;
  // Format to 2 decimal places
  const formattedValue = Math.abs(percentage).toFixed(2);
  const pnlText = isPositive ? `+${formattedValue}%` : `-${formattedValue}%`;

  // Handle zero case
  if (percentage === 0) {
    return (
      <View>
        <Text
          style={{
            color: COLORS.white60,
            fontSize: moderateScale(12),
          }}
        >
          0.00%
        </Text>
      </View>
    );
  }

  return (
    <View>
      <Text
        style={{
          color: isPositive ? COLORS.tradeBuy : COLORS.tradeSell,
          fontSize: moderateScale(12),
        }}
      >
        {pnlText}
      </Text>
    </View>
  );
};

export default Pnl24h;
