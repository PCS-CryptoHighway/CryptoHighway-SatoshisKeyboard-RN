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

type SideToggleProps = {
  side: 'LONG' | 'SHORT';
  onSelect: (side: 'LONG' | 'SHORT') => void;
};

const SideToggle = ({ side, onSelect }: SideToggleProps) => {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.tab, side === 'SHORT' && styles.tabActiveShort]}
        onPress={() => {
          fx.his('medium'); // iOS LongShortSheet yön seçimi: hapticFeedback(style: .medium) — karar ağır
          onSelect('SHORT');
        }}
      >
        <Text
          style={[styles.label, side === 'SHORT' && styles.labelActiveShort]}
        >
          Short
        </Text>
      </Pressable>
      <Pressable
        style={[styles.tab, side === 'LONG' && styles.tabActiveLong]}
        onPress={() => {
          fx.his('medium');
          onSelect('LONG');
        }}
      >
        <Text style={[styles.label, side === 'LONG' && styles.labelActiveLong]}>
          Long
        </Text>
      </Pressable>
    </View>
  );
};

export default React.memo(SideToggle);

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    backgroundColor: r('girdi', K.white5),
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
  tab: {
    flex: 1,
    height: verticalScale(40),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(10),
  },
  tabActiveLong: {
    backgroundColor: r('kazanc', K.tradeBuy),
  },
  tabActiveShort: {
    backgroundColor: r('zarar', K.tradeSell),
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: r('solukIkincil', K.white40),
  },
  labelActiveLong: {
    color: r('metin', K.white),
  },
  labelActiveShort: {
    color: r('metin', K.white),
  },
}));
