/**
 * OverloadValueText - Isolated component for displaying overload USD value
 *
 * OPTIMIZATION: Only this component subscribes to the store and re-renders
 * when the value changes. Parent components (HUD, OverloadButton) don't re-render.
 */

import React from 'react';
import { Text, TextStyle, StyleProp } from 'react-native';
import { useLFAGameStore } from '../../store/LFA/LFA3Store';

interface OverloadValueTextProps {
  style?: StyleProp<TextStyle>;
  prefix?: string;
}

const OverloadValueText: React.FC<OverloadValueTextProps> = ({
  style,
  prefix = '$',
}) => {
  const calculateOverloadValue = useLFAGameStore(
    state => state.calculateOverloadValue,
  );
  const combo = useLFAGameStore(state => state.combo); // Trigger on combo change

  const usdValue = calculateOverloadValue();

  return (
    <Text style={style}>
      {prefix}
      {usdValue.toFixed(2)}
    </Text>
  );
};

export default OverloadValueText;
