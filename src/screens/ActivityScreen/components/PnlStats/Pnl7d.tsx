import { Text, View } from 'react-native';
import { COLORS } from '../../../../theme/colors';
import { moderateScale } from '../../../../utils/metrics';

const Pnl7d = () => {
  const pnlValue = 5.62;
  const isPositive = pnlValue > 0;
  const pnlText = isPositive ? '+' + pnlValue + '%' : pnlValue + '%';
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

export default Pnl7d;
