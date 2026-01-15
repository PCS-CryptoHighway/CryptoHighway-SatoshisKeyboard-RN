import React, { useEffect } from 'react';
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
import { useUserItems } from '../../../../hook/inventory/inventory.hook';
import { useMarketSnapshot } from '../../../../hook/marketplace/marketplace.hook';

// Integer quantity için numpad layout
const NUMPAD_LAYOUT = [
  [
    { value: 'MAX', type: 'action' as const },
    { value: '1', type: 'number' as const },
    { value: '2', type: 'number' as const },
    { value: '3', type: 'number' as const },
  ],
  [
    { value: '%75', type: 'action' as const },
    { value: '4', type: 'number' as const },
    { value: '5', type: 'number' as const },
    { value: '6', type: 'number' as const },
  ],
  [
    { value: '%50', type: 'action' as const },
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
  const { data: userItemsData } = useUserItems();

  const appendDigit = useTerminalStore(s => s.appendDigit);
  const removeDigit = useTerminalStore(s => s.removeDigit);
  const clear = useTerminalStore(s => s.clear);
  const setMax = useTerminalStore(s => s.setMax);
  const applyPercentage = useTerminalStore(s => s.applyPercentage);
  const setMaxQuantity = useTerminalStore(s => s.setMaxQuantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Snapshot - satışta kaç adet var
  const { data: snapshot } = useMarketSnapshot(selectedPair?.id ?? null);

  // Max quantity hesapla ve store'a yaz
  useEffect(() => {
    if (!selectedPair) {
      setMaxQuantity(0);
      return;
    }

    // BUY modunda: satışta olan miktar (availableForSale)
    if (tradeMode === 'BUY') {
      const max = snapshot?.availableForSale ?? 0;
      setMaxQuantity(max);
      return;
    }

    // SELL modunda: kullanıcının envanterdeki item sayısı
    const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
    const userItem = userItems.find(
      item => item.itemId === selectedPair.baseItemId,
    );
    const max = userItem?.availableQuantity ?? 0;
    setMaxQuantity(max);
  }, [
    selectedPair,
    tradeMode,
    snapshot?.availableForSale,
    userItemsData,
    setMaxQuantity,
  ]);

  const handleNumpadPress = (value: string) => {
    // Sayı tuşları
    if (/^[0-9]$/.test(value)) {
      appendDigit(value);
      return;
    }

    // Virgül - şimdilik bir şey yapmasın (integer mode)
    if (value === ',') {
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

    // MAX
    if (value === 'MAX') {
      setMax();
      return;
    }

    // Yüzde butonları (%25, %50, %75)
    if (value.startsWith('%')) {
      const percent = parseInt(value.slice(1), 10);
      applyPercentage(percent);
      return;
    }
  };

  const handleActionPress = () => {
    console.log('Action button pressed');
    // TODO: Marketplace order API call
  };

  // Button label - BUY/SELL moduna göre değişir
  const actionLabel = tradeMode === 'BUY' ? 'BUY' : 'SELL';
  const actionColor: [string, string] =
    tradeMode === 'BUY'
      ? [theme.colors.primary, theme.colors.background2]
      : [theme.colors.error, theme.colors.background2];

  return (
    <View style={styles.container}>
      <Button
        label={actionLabel}
        filled={true}
        color={actionColor}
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
