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

  const handleNumpadPress = (value: string) => {
    console.log('Numpad pressed:', value);
    // TODO: Handle numpad input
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
