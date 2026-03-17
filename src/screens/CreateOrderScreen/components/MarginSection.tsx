import React, { useCallback } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import SliderControl from '../../../components/SliderControl';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

const PRESET_PERCENTS = [25, 50, 75, 100];

type MarginSectionProps = {
  marginUsd: string;
  sliderValue: number;
  walletBalance: string;
  onMarginChange: (value: string) => void;
  onSliderChange: (percent: number) => void;
};

const MarginSection = ({
  marginUsd,
  sliderValue,
  walletBalance,
  onMarginChange,
  onSliderChange,
}: MarginSectionProps) => {
  const handlePreset = useCallback(
    (p: number) => onSliderChange(p),
    [onSliderChange],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Margin</Text>
        <Text style={styles.balance}>Balance: {walletBalance} USD</Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          value={marginUsd}
          onChangeText={onMarginChange}
          keyboardType="number-pad"
          style={styles.input}
          placeholderTextColor={COLORS.white40}
          placeholder="0"
        />
        <Text style={styles.currency}>USD</Text>
      </View>

      <View style={styles.sliderWrapper}>
        <SliderControl
          min={1}
          max={100}
          value={sliderValue}
          step={1}
          startLabel="1%"
          endLabel="100%"
          showHint
          hintFormatter={v => `${Math.round(v)}%`}
          onChange={onSliderChange}
          fillColor={COLORS.cyan}
        />
      </View>

      <View style={styles.percentsRow}>
        {PRESET_PERCENTS.map(p => {
          const isActive = sliderValue === p;
          return (
            <Pressable
              key={p}
              onPress={() => handlePreset(p)}
              style={[styles.percentBtn, isActive && styles.percentBtnActive]}
            >
              <Text
                style={[
                  styles.percentBtnText,
                  isActive && styles.percentBtnTextActive,
                ]}
              >
                {p}%
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default React.memo(MarginSection);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(16),
    gap: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white60,
  },
  balance: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  input: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(22),
    color: COLORS.white,
    padding: 0,
  },
  currency: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white40,
  },
  sliderWrapper: {
    paddingHorizontal: horizontalScale(4),
  },
  percentsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(6),
  },
  percentBtn: {
    flex: 1,
    paddingVertical: verticalScale(5),
    alignItems: 'center',
    borderRadius: moderateScale(6),
    backgroundColor: COLORS.white5,
  },
  percentBtnActive: {
    backgroundColor: COLORS.cyan10,
    borderWidth: 1,
    borderColor: COLORS.cyan20,
  },
  percentBtnText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: COLORS.white40,
  },
  percentBtnTextActive: {
    color: COLORS.cyan,
  },
});
