import { Text, View } from 'react-native';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { moderateScale } from '../../../../utils/metrics';

interface Pnl24hProps {
  percentage: number;
}

const Pnl24h = ({ percentage }: Pnl24hProps) => {
  const r = useRenk();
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
            color: r('soluk', K.white60),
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
          color: isPositive ? r('kazanc', K.tradeBuy) : r('zarar', K.tradeSell),
          fontSize: moderateScale(12),
        }}
      >
        {pnlText}
      </Text>
    </View>
  );
};

export default Pnl24h;
