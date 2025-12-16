import { View, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import styles from './styles';
import { BinanceInterval } from '../../../services/binance/binance.service';

// Map UI labels to Binance intervals
export const TIME_OPTIONS: { label: string; interval: BinanceInterval }[] = [
  { label: '1s', interval: '1s' },
  { label: '1m', interval: '1m' },
  { label: '3m', interval: '3m' },
  { label: '5m', interval: '5m' },
  { label: '30m', interval: '30m' },
  { label: '1h', interval: '1h' },
];

export type TimeOption = BinanceInterval;

type Props = {
  selected: TimeOption;
  onChange: (option: TimeOption) => void;
};

const Time: React.FC<Props> = ({ selected, onChange }) => {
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
  return (
    <TouchableOpacity onPress={onPress} style={styles.timeItem}>
      <Text style={[styles.timeLabel, isSelected && styles.selected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default Time;
