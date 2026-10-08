import React, { memo, useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { DATE_PRESETS, getDateFromPreset } from '../services/signalProContent.service';

type DateFilterBarProps = {
  onFromChange: (from: string | undefined) => void;
  onToChange: (to: string | undefined) => void;
};

const DateFilterBar = ({ onFromChange, onToChange }: DateFilterBarProps) => {
  const styles = useStyles();
  // Seçim gün sayısıyla tutulur: etiket dile göre değişir (RN-ch-dil), 0 = tümü.
  const [activeDays, setActiveDays] = useState<number>(0);

  const handlePreset = useCallback(
    (days: number) => {
      setActiveDays(days);
      onFromChange(getDateFromPreset(days));
      onToChange(undefined);
    },
    [onFromChange, onToChange],
  );

  return (
    <View style={styles.container}>
      {DATE_PRESETS.map(preset => {
        const active = activeDays === preset.days;
        return (
          <Pressable
            key={preset.days}
            onPress={() => handlePreset(preset.days)}
            style={[styles.preset, active && styles.presetActive]}
          >
            <Text style={[styles.presetText, active && styles.presetTextActive]}>
              {preset.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default memo(DateFilterBar);

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    marginBottom: verticalScale(12),
  },
  preset: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    backgroundColor: r('girdi', K.white5),
  },
  presetActive: {
    backgroundColor: r('vurgu', K.white10, 0.1),
  },
  presetText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.white40),
  },
  presetTextActive: {
    color: r('metin', K.white),
  },
}));
