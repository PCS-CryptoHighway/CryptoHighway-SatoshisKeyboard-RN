import { View, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import useStyles from './styles';
import {
  EKRAN_ARALIKLARI,
  PazarAraligi,
} from '../../../providers/Price/araliklar';

// Sunucunun bildiği aralıklar (araliklar.ts, iOS MarketIntervals ile aynı).
// 1.3'ün '15m'i sunucuda yoktu ve sessizce 1 günlük grafik dönüyordu.
export const TIME_OPTIONS: { label: string; interval: PazarAraligi }[] =
  EKRAN_ARALIKLARI.map(interval => ({ label: interval, interval }));

export type TimeOption = PazarAraligi;

type Props = {
  selected: TimeOption;
  onChange: (option: TimeOption) => void;
};

const Time: React.FC<Props> = ({ selected, onChange }) => {
  const styles = useStyles();
  return (
    <View style={styles.timeContainer}>
      {TIME_OPTIONS.map(({ label, interval }) => (
        <TimeItem
          key={interval}
          label={label}
          interval={interval}
          isSelected={selected === interval}
          onPress={() => onChange(interval)}
        />
      ))}
    </View>
  );
};

type TimeItemProps = {
  label: string;
  interval: TimeOption;
  isSelected: boolean;
  onPress: () => void;
};

const TimeItem: React.FC<TimeItemProps> = ({ label, isSelected, onPress }) => {
  const styles = useStyles();
  return (
    <TouchableOpacity onPress={onPress} style={styles.timeItem}>
      <Text style={[styles.timeLabel, isSelected && styles.selected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default Time;
