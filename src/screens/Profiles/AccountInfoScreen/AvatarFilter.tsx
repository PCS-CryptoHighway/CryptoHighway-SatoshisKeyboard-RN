import { Pressable, StyleSheet, Text } from 'react-native';
import React from 'react';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

type FilterProps = {
  value: string;
  onChange: (value: string) => void;
  focused: boolean;
};

const Filter: React.FC<FilterProps> = ({ value, onChange, focused }) => {
  const r = useRenk();
  const fontFamily = focused ? 'Inter-Bold' : 'Inter-Regular';
  const backgroundColor = focused
    ? r('girdi', K.surfaceDark4)
    : r('kart', K.surfaceDark);
  return (
    <Pressable
      style={[
        styles.filterContainer,
        {
          backgroundColor,
        },
      ]}
      onPress={() => onChange(value)}
    >
      <Text
        style={[
          styles.filterText,
          {
            color: r('metin', K.white2),
            fontFamily,
          },
        ]}
      >
        {value}
      </Text>
    </Pressable>
  );
};

export default Filter;

const styles = StyleSheet.create({
  filterContainer: {
    width: verticalScale(112),
    height: horizontalScale(28),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(2),
  },
  filterText: {
    ...TYPOGRAPHY.caption,
  },
});
