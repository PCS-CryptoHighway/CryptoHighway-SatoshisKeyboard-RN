import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type CardRowProps = {
  label: string;
  value?: string;
  valueColor?: string;
  smallValue?: boolean;
  valueSlot?: React.ReactNode;
  rightLabel?: string;
  rightValue?: string;
  rightValueColor?: string;
  rightSmallValue?: boolean;
  rightSlot?: React.ReactNode;
  last?: boolean;
};

const CardRow = ({
  label,
  value,
  valueColor,
  smallValue = false,
  valueSlot,
  rightLabel,
  rightValue,
  rightValueColor,
  rightSmallValue = false,
  rightSlot,
  last = false,
}: CardRowProps) => (
  <View style={[styles.container, last && styles.containerLast]}>
    <View style={styles.half}>
      <Text style={styles.label}>{label}</Text>
      {valueSlot ?? (
        <Text
          style={[
            smallValue ? styles.valueSmall : styles.value,
            {
              color: valueColor ?? (smallValue ? COLORS.white60 : COLORS.white),
            },
          ]}
        >
          {value}
        </Text>
      )}
    </View>
    {rightLabel && (rightSlot || rightValue) && (
      <View style={[styles.half, styles.rightHalf]}>
        <Text style={styles.label}>{rightLabel}</Text>
        {rightSlot ?? (
          <Text
            style={[
              rightSmallValue ? styles.valueSmall : styles.value,
              {
                color:
                  rightValueColor ??
                  (rightSmallValue ? COLORS.white60 : COLORS.white),
              },
            ]}
          >
            {rightValue}
          </Text>
        )}
      </View>
    )}
  </View>
);

export default React.memo(CardRow);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: verticalScale(12),
  },
  containerLast: {
    marginBottom: 0,
  },
  half: {
    flex: 1,
  },
  rightHalf: {
    alignItems: 'flex-end',
  },
  label: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: COLORS.white40,
    marginBottom: verticalScale(4),
  },
  value: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
  valueSmall: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
  },
});
