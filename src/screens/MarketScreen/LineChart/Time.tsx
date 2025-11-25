import { View, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import styles from './styles';

const TIME_OPTIONS = ['1 s', '1 m', '1 h', '4 h', '1 d', '1 w'] as const;
export type TimeOption = (typeof TIME_OPTIONS)[number];

type Props = {
  selected: TimeOption;
  onChange: (option: TimeOption) => void;
};

const Time: React.FC<Props> = ({ selected, onChange }) => {
  return (
    <View style={styles.timeContainer}>
      {TIME_OPTIONS.map(option => (
        <TimeItem
          key={option}
          option={option}
          selected={selected}
          onChange={onChange}
        />
      ))}
    </View>
  );
};

const TimeItem: React.FC<{
  option: TimeOption;
  selected: TimeOption;
  onChange: (option: TimeOption) => void;
}> = ({ option, selected, onChange }) => {
  return (
    <TouchableOpacity
      onPress={() => onChange(option)}
      style={[styles.timeItem]}
    >
      <Text style={[styles.timeLabel, selected === option && styles.selected]}>
        {option}
      </Text>
    </TouchableOpacity>
  );
};

export default Time;
