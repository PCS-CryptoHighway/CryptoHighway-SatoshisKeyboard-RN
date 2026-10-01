import React from 'react';
import { View, Text } from 'react-native';
import { moderateScale, verticalScale } from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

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
}: CardRowProps) => {
  const r = useRenk();
  const styles = useStyles();
  return (
    <View style={[styles.container, last && styles.containerLast]}>
      <View style={styles.half}>
        <Text style={styles.label}>{label}</Text>
        {valueSlot ?? (
          <Text
            style={[
              smallValue ? styles.valueSmall : styles.value,
              {
                color:
                  valueColor ??
                  (smallValue ? r('soluk', K.white60) : r('metin', K.white)),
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
                    (rightSmallValue
                      ? r('soluk', K.white60)
                      : r('metin', K.white)),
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
};

export default React.memo(CardRow);

const useStyles = ekranStili(r => ({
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
    color: r('solukIkincil', K.white40),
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
}));
