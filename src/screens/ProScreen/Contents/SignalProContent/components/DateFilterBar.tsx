import React, { memo, useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import { DATE_PRESETS, getDateFromPreset } from '../services/signalProContent.service';

type DateFilterBarProps = {
  onFromChange: (from: string | undefined) => void;
  onToChange: (to: string | undefined) => void;
};

const DateFilterBar = ({ onFromChange, onToChange }: DateFilterBarProps) => {
  const [activePreset, setActivePreset] = useState<string>('All');

  const handlePreset = useCallback(
    (label: string, days: number) => {
      setActivePreset(label);
      onFromChange(getDateFromPreset(days));
      onToChange(undefined);
    },
    [onFromChange, onToChange],
  );

  return (
    <View style={styles.container}>
      {DATE_PRESETS.map(preset => {
        const active = activePreset === preset.label;
        return (
          <Pressable
            key={preset.label}
            onPress={() => handlePreset(preset.label, preset.days)}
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

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    marginBottom: verticalScale(12),
  },
  preset: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.white5,
  },
  presetActive: {
    backgroundColor: COLORS.white10,
  },
  presetText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
  presetTextActive: {
    color: COLORS.white,
  },
});
