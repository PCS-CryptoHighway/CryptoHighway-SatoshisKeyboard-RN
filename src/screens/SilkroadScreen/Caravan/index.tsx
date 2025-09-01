import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import CaravanTitle from './CaravanTitle';
import CaravanFilter from './CaravanFilter';
import { useCallback, useState } from 'react';
import CaravanCard from './CaravanCard';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { IMAGES } from '../../../constants/images';
import TopupCard from './TopupCard';

type CaravanProps = {
  style?: StyleProp<ViewStyle>;
};

export type Currency = 'USD' | 'PCS';

const Caravan: React.FC<CaravanProps> = () => {
  const [filter, setFilter] = useState<string>('PCS');
  const handleFilterChange = useCallback((next: string) => {
    setFilter(next);
  }, []);
  return (
    <View style={styles.container}>
      <CaravanTitle />
      <CaravanFilter filter={filter} onFilter={handleFilterChange} />
      <View style={styles.cardContainer}>
        <CaravanCard
          from={<TopupCard currency="PCS" amount="1" />}
          backgroundImage={IMAGES.pcs_logo}
          amount="0.05"
          amountCurrency="$"
        />
        <CaravanCard
          from={<TopupCard currency="PCS" amount="10" />}
          backgroundImage={IMAGES.pcs_logo}
          amount="0.05"
          amountCurrency="$"
        />
        <CaravanCard
          from={<TopupCard currency="PCS" amount="100M" />}
          backgroundImage={IMAGES.pcs_logo}
          amount="0.05"
          amountCurrency="$"
        />
      </View>
    </View>
  );
};

export default Caravan;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    gap: verticalScale(12),
    marginTop: verticalScale(26),
  },
  cardContainer: {
    flexDirection: 'row',
    gap: horizontalScale(25),
  },
});
