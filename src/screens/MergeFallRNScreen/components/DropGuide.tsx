import React from 'react';
import { Circle, Line, Text as SvgText } from 'react-native-svg';
import { getTierConfig } from '../constants/coinTiers';
import { BasketLayout } from '../types/game.types';

interface DropGuideProps {
  dropX: number;
  currentTier: number;
  basket: BasketLayout;
  visible: boolean;
}

const DropGuide: React.FC<DropGuideProps> = ({ dropX, currentTier, basket, visible }) => {
  if (!visible) return null;

  const cfg = getTierConfig(currentTier);
  const coinY = basket.y - cfg.radius - 8;
  const fontSize = Math.max(cfg.radius * 0.45, 8);

  return (
    <>
      {/* Vertical guide line */}
      <Line
        x1={dropX}
        y1={coinY + cfg.radius}
        x2={dropX}
        y2={basket.y + basket.height}
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={1}
        strokeDasharray="4,5"
      />

      {/* Current coin preview */}
      <Circle
        cx={dropX}
        cy={coinY}
        r={cfg.radius}
        fill={cfg.color}
        opacity={0.88}
      />
      <SvgText
        x={dropX}
        y={coinY + fontSize * 0.35}
        fontSize={fontSize}
        fontFamily="DMSans-Bold"
        fill="#fff"
        textAnchor="middle"
        opacity={0.9}
        pointerEvents="none"
      >
        {cfg.symbol}
      </SvgText>
    </>
  );
};

export default React.memo(DropGuide);
