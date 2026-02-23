import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { useMergeFallRNStore } from '../stores/mergeFallRNStore';
import { getTierConfig } from '../constants/coinTiers';
import { moderateScale, verticalScale } from '../../../utils/metrics';

const PREVIEW_SIZE = 56;
const COIN_RADIUS = 20;

const NextCoinIndicator: React.FC = () => {
  const nextTier = useMergeFallRNStore(s => s.nextTier);
  const cfg = getTierConfig(nextTier);
  const fontSize = Math.max(COIN_RADIUS * 0.55, 9);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>NEXT</Text>
      <Svg width={PREVIEW_SIZE} height={PREVIEW_SIZE}>
        <Circle
          cx={PREVIEW_SIZE / 2}
          cy={PREVIEW_SIZE / 2}
          r={COIN_RADIUS}
          fill={cfg.color}
          opacity={0.9}
        />
        <SvgText
          x={PREVIEW_SIZE / 2}
          y={PREVIEW_SIZE / 2 + fontSize * 0.35}
          fontSize={fontSize}
          fontFamily="DMSans-Bold"
          fill="#fff"
          textAnchor="middle"
        >
          {cfg.symbol}
        </SvgText>
      </Svg>
      <Text style={styles.name}>{cfg.name}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: verticalScale(2),
  },
  label: {
    fontSize: moderateScale(10),
    fontFamily: 'DMSans-Medium',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1.5,
  },
  name: {
    fontSize: moderateScale(11),
    fontFamily: 'DMSans-SemiBold',
    color: 'rgba(255,255,255,0.7)',
  },
});

export default React.memo(NextCoinIndicator);
