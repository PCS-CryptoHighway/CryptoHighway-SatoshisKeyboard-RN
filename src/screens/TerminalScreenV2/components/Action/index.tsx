import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../../../components/Button';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../../utils/metrics';
import NumpadItem from './NumpadItem';
import { useTerminalStore } from '../../store/terminalStore';
import { useWallet } from '../../../../hook/profile/profile.hook';

const NUMPAD_LAYOUT = [
  [
    { value: 'MAX', type: 'action' as const },
    { value: '1', type: 'number' as const },
    { value: '2', type: 'number' as const },
    { value: '3', type: 'number' as const },
  ],
  [
    { value: '%73', type: 'action' as const },
    { value: '4', type: 'number' as const },
    { value: '5', type: 'number' as const },
    { value: '6', type: 'number' as const },
  ],
  [
    { value: '%55', type: 'action' as const },
    { value: '7', type: 'number' as const },
    { value: '8', type: 'number' as const },
    { value: '9', type: 'number' as const },
  ],
  [
    { value: 'CLEAR', type: 'action' as const },
    { value: ',', type: 'number' as const },
    { value: '0', type: 'number' as const },
    { value: 'backspace', type: 'icon' as const },
  ],
];

const Action = () => {
  const { theme } = useTheme();
  const { data: wallet } = useWallet();
  const appendDigit = useTerminalStore(s => s.appendDigit);
  const appendDecimal = useTerminalStore(s => s.appendDecimal);
  const removeDigit = useTerminalStore(s => s.removeDigit);
  const clear = useTerminalStore(s => s.clear);
  const setMax = useTerminalStore(s => s.setMax);
  const applyPercentage = useTerminalStore(s => s.applyPercentage);

  // Gerçek USD bakiyesi
  const maxBalance = parseFloat(wallet?.usdBalance ?? '0');

  const handleNumpadPress = (value: string) => {
    // Sayı tuşları
    if (/^[0-9]$/.test(value)) {
      appendDigit(value);
      return;
    }

    // Virgül = ondalık
    if (value === ',') {
      appendDecimal();
      return;
    }

    // Backspace
    if (value === 'backspace') {
      removeDigit();
      return;
    }

    // CLEAR
    if (value === 'CLEAR') {
      clear();
      return;
    }

    // MAX - gerçek bakiyeyi kullan
    if (value === 'MAX') {
      setMax(maxBalance);
      return;
    }

    // Yüzde butonları (%55, %73) - gerçek bakiyeden hesapla
    if (value.startsWith('%')) {
      const percent = parseInt(value.slice(1), 10);
      applyPercentage(percent, maxBalance);
      return;
    }
  };

  const handleActionPress = () => {
    console.log('Action button pressed');
    // TODO: Handle action
  };

  return (
    <View style={styles.container}>
      <Button
        label="Action"
        filled={true}
        color={[theme.colors.primary, theme.colors.background2]}
        style={[
          { height: verticalScale(48), borderRadius: moderateScale(12) },
          { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(20) },
        ]}
        onPress={handleActionPress}
      />
      <View style={styles.numpadContainer}>
        {NUMPAD_LAYOUT.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numpadRow}>
            {row.map(item => (
              <NumpadItem
                key={item.value}
                value={item.value}
                type={item.type}
                onPress={handleNumpadPress}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

export default Action;

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(8),
  },
  numpadContainer: {
    marginTop: verticalScale(12),
  },
  numpadRow: {
    flexDirection: 'row',
  },
});
