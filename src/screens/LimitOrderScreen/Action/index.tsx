import React from 'react';
import { Pressable, View } from 'react-native';
import Numpad from '../../../components/Numpad';
import { getNumpadLayout } from './types';
import Button from '../../../components/Button';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import Spacer from '../../../components/Spacer';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTerminalStore } from '../../TerminalScreen/store/terminalStore';
import { seciliParaDili } from '../../../sk/sayi/sayi';

interface LimitOrderActionProps {
  limitPrice?: number;
  setLimitPrice?: (price: number) => void;
  onSave?: () => void;
}

const LimitOrderAction = ({
  limitPrice: propLimitPrice,
  setLimitPrice: propSetLimitPrice,
  onSave,
}: LimitOrderActionProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const style = useStyles();
  const [isNumpadVisible, setIsNumpadVisible] = React.useState(true);
  const rotation = useSharedValue(180);

  const selectedPair = useTerminalStore(s => s.selectedPair);
  const storeLimitPrice = useTerminalStore(s => s.limitPrice);
  const tradeMode = useTerminalStore(s => s.tradeMode);
  const storeSetLimitPrice = useTerminalStore(s => s.setLimitPrice);

  const limitPrice =
    propLimitPrice !== undefined ? propLimitPrice : storeLimitPrice;
  const setLimitPrice = propSetLimitPrice || storeSetLimitPrice;

  // Helper to format/parse price
  const updatePrice = (newPrice: number) => {
    // Basic validation or formatting if needed
    setLimitPrice(newPrice);
  };

  const handleNumpadPress = (value: string) => {
    if (!selectedPair) return;

    const currentPriceStr = limitPrice.toString();
    const lastPrice = parseFloat(selectedPair.lastPrice || '0');

    if (value === 'CLEAR') {
      // Reset to 0
      updatePrice(0);
      return;
    }

    if (value === 'BACKSPACE') {
      // Remove last digit
      if (currentPriceStr.length > 1) {
        const newPriceStr = currentPriceStr.slice(0, -1);
        updatePrice(parseFloat(newPriceStr) || 0);
      } else {
        updatePrice(0);
      }
      return;
    }

    // Percentage logic: Add % to LAST PRICE (not current limit price)
    if (value.includes('%')) {
      const percentage = parseInt(value.replace('+', '').replace('%', ''), 10);
      if (!isNaN(percentage)) {
        const newPrice = lastPrice * (1 + percentage / 100);
        // Round to price precision? Assuming 2 decimals for now based on UI
        updatePrice(parseFloat(newPrice.toFixed(2)));
      }
      return;
    }

    // Number input
    // If current price is 0 or we just reset, replace it. Otherwise append.
    // However, if we want "keyboard like" behavior:
    // If the value is 0 (initial), replaces 0.
    // NOTE: handling decimal points might be tricky if not in numpad.
    // Assuming integer/float input logic:
    let newPriceStr = currentPriceStr;
    if (limitPrice === 0) {
      newPriceStr = value;
    } else {
      newPriceStr = currentPriceStr + value;
    }

    // Safety check for valid number
    if (!isNaN(parseFloat(newPriceStr))) {
      updatePrice(parseFloat(newPriceStr));
    }
  };

  const handleToggleNumpad = () => {
    const nextState = !isNumpadVisible;
    setIsNumpadVisible(nextState);
    rotation.value = withTiming(nextState ? 180 : 0);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  return (
    <View style={style.container}>
      <View style={style.actionContainer}>
        <View style={{ flex: 1 }}>
          <Button
            color={[r('vurgu', K.cyan), r('vurguUstu', K.dark2)]}
            label={t('limitOrder.save')}
            onPress={() => {
              if (onSave) {
                onSave();
              } else {
                // Default behavior if no onSave prop provided (maybe just log or do nothing)
              }
            }}
          />
        </View>
        <Pressable style={style.iconContainer} onPress={handleToggleNumpad}>
          <Animated.View style={animatedStyle}>
            <Icon name="caret-down" size={24} color={r('vurgu', K.cyan)} />
          </Animated.View>
        </Pressable>
      </View>
      {isNumpadVisible && (
        <>
          <Spacer height={verticalScale(32)} />
          <Spacer height={verticalScale(32)} />
          <Numpad
            layout={getNumpadLayout(tradeMode === 'BUY', seciliParaDili())}
            onPress={handleNumpadPress}
          />
        </>
      )}
    </View>
  );
};

export default LimitOrderAction;

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: horizontalScale(16),
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: horizontalScale(16),
  },
  iconContainer: {
    padding: moderateScale(12),
    borderRadius: 100,
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
}));
