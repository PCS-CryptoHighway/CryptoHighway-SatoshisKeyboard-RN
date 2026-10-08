import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { fx } from '../../../sk/fx/fx';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

type OrderType = 'MARKET' | 'LIMIT';

type OrderTypeToggleProps = {
  value: OrderType;
  onSelect: (type: OrderType) => void;
};

const TYPES: { key: OrderType; label: string }[] = [
  { key: 'MARKET', label: 'Market' },
  { key: 'LIMIT', label: 'Limit' },
];

const OrderTypeToggle = ({ value, onSelect }: OrderTypeToggleProps) => {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      {TYPES.map(({ key, label }) => (
        <Pressable
          key={key}
          style={[styles.tab, value === key && styles.tabActive]}
          onPress={() => {
            fx.his('light'); // iOS LongShortSheet emir türü: hapticFeedback()
            onSelect(key);
          }}
        >
          <Text style={[styles.label, value === key && styles.labelActive]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

export default React.memo(OrderTypeToggle);

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  tab: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(8),
    backgroundColor: r('girdi', K.white5),
  },
  tabActive: {
    backgroundColor: r('vurgu', K.cyan10, 0.1),
    borderWidth: 1,
    borderColor: r('vurgu', K.cyan20, 0.2),
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.white40),
  },
  labelActive: {
    color: r('vurgu', K.cyan),
  },
}));
