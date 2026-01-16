import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { useTerminalStore } from '../../store/terminalStore';
import { SheetAPI } from '../../../../store/sheetStore';
import {
  verticalScale,
  horizontalScale,
  moderateScale,
} from '../../../../utils/metrics';
import { Button } from '../../../../components/Button';
import NumpadItem from '../Action/NumpadItem';
import { COLORS } from '../../../../theme/colors';

type LimitPriceSheetProps = {
  id: string;
};

// Layout for Numpad
const NUMPAD_LAYOUT = [
  [
    { value: '1', type: 'number' as const },
    { value: '2', type: 'number' as const },
    { value: '3', type: 'number' as const },
  ],
  [
    { value: '4', type: 'number' as const },
    { value: '5', type: 'number' as const },
    { value: '6', type: 'number' as const },
  ],
  [
    { value: '7', type: 'number' as const },
    { value: '8', type: 'number' as const },
    { value: '9', type: 'number' as const },
  ],
  [
    { value: '00', type: 'number' as const },
    { value: '0', type: 'number' as const },
    { value: 'backspace', type: 'icon' as const },
  ],
];

const PRESETS = [
  { label: 'Last Price', value: 'LAST' },
  { label: '+1%', value: 1.01 },
  { label: '+5%', value: 1.05 },
  { label: '-1%', value: 0.99 },
  { label: '-5%', value: 0.95 },
];

const LimitPriceSheet = ({ id }: LimitPriceSheetProps) => {
  const { theme } = useTheme();

  const currentLimitPrice = useTerminalStore(s => s.limitPrice);
  const setLimitPrice = useTerminalStore(s => s.setLimitPrice);
  const selectedPair = useTerminalStore(s => s.selectedPair);

  const [priceString, setPriceString] = useState(
    currentLimitPrice > 0 ? Math.floor(currentLimitPrice).toString() : '',
  );

  // Initialize with Last Price if empty or zero
  useEffect(() => {
    if (
      (currentLimitPrice === 0 || priceString === '') &&
      selectedPair?.lastPrice
    ) {
      setPriceString(Math.floor(parseFloat(selectedPair.lastPrice)).toString());
    }
  }, []); // Run once on mount

  const handleNumpadPress = (value: string) => {
    if (value === 'backspace') {
      setPriceString(prev => prev.slice(0, -1));
      return;
    }

    if (/^[0-9]+$/.test(value)) {
      setPriceString(prev => {
        if (prev === '0') return value;
        return prev + value;
      });
      return;
    }
  };

  const handlePreset = (preset: { label: string; value: string | number }) => {
    if (!selectedPair?.lastPrice) return;
    const basePrice = parseFloat(selectedPair.lastPrice);

    if (preset.value === 'LAST') {
      setPriceString(Math.floor(basePrice).toString());
    } else if (typeof preset.value === 'number') {
      // Apply percentage to CURRENT input if exists, otherwise base on Last Price?
      // Usually presets apply to Last Price or Current Input. Let's use Last Price for simplicity in this context or create spread logic.
      // Getting closer to Jupiter: Spread from Last Price.
      const newPrice = basePrice * preset.value;
      setPriceString(Math.floor(newPrice).toString());
    }
  };

  const handleConfirm = () => {
    const newPrice = parseInt(priceString || '0', 10);
    setLimitPrice(newPrice);
    SheetAPI.close(id);
  };

  const displayPrice = parseInt(priceString || '0', 10).toLocaleString(
    'en-US',
    {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
  );

  const lastPriceDisplay = selectedPair?.lastPrice
    ? parseFloat(selectedPair.lastPrice).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
      })
    : '$0.00';

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* Header / Drag Handle Area */}
      <View style={styles.header}>
        <View style={styles.dragHandle} />
        <Text style={[styles.title, { color: COLORS.white }]}>
          Set Limit Price
        </Text>
      </View>

      {/* Main Input Display */}
      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: theme.colors.text.muted2 }]}>
          PRICE (USD)
        </Text>
        <Text style={[styles.priceText, { color: COLORS.white }]}>
          {displayPrice}
        </Text>
        <Text style={[styles.subText, { color: theme.colors.text.muted3 }]}>
          Market Price: {lastPriceDisplay}
        </Text>
      </View>

      {/* Presets Row */}
      <View style={styles.presetsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsScroll}
        >
          {PRESETS.map((p, i) => (
            <Pressable
              key={i}
              style={[styles.presetButton, { borderColor: COLORS.border }]}
              onPress={() => handlePreset(p)}
            >
              <Text
                style={[styles.presetText, { color: theme.colors.text.muted2 }]}
              >
                {p.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.divider} />

      {/* Numpad */}
      <View style={styles.numpadContainer}>
        {NUMPAD_LAYOUT.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numpadRow}>
            {row.map(item => (
              <View key={item.value} style={styles.numpadWrapper}>
                <NumpadItem
                  value={item.value}
                  type={item.type}
                  onPress={handleNumpadPress}
                />
              </View>
            ))}
          </View>
        ))}
      </View>

      {/* Action Button */}
      <View style={styles.footer}>
        <Button
          label="Confirm Price"
          onPress={handleConfirm}
          filled
          color={[theme.colors.primary, theme.colors.onPrimary]}
          style={[styles.confirmButton]}
        />
      </View>
    </View>
  );
};

export default LimitPriceSheet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  header: {
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(20),
  },
  dragHandle: {
    width: horizontalScale(40),
    height: verticalScale(4),
    backgroundColor: COLORS.surfaceDark4,
    borderRadius: 2,
    marginBottom: verticalScale(16),
  },
  title: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(16),
  },
  inputContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  inputLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(8),
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  priceText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(42),
    marginBottom: verticalScale(8),
  },
  subText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
  },
  presetsContainer: {
    marginBottom: verticalScale(24),
    height: verticalScale(40),
  },
  presetsScroll: {
    paddingHorizontal: horizontalScale(4),
    gap: horizontalScale(8),
  },
  presetButton: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(20),
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  presetText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceDark3,
    marginBottom: verticalScale(24),
    opacity: 0.5,
  },
  numpadContainer: {
    flex: 1,
  },
  numpadRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: verticalScale(8),
  },
  numpadWrapper: {
    width: '30%', // Grid spacing
    marginHorizontal: '1.5%',
  },
  footer: {
    marginBottom: verticalScale(32), // More space at bottom
  },
  confirmButton: {
    height: verticalScale(56),
    borderRadius: moderateScale(16),
  },
});
