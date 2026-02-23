import React from 'react';
import { Rect, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import { WALL_THICKNESS } from '../constants/gameConfig';
import { BasketLayout } from '../types/game.types';

interface BasketViewProps {
  basket: BasketLayout;
}

const WALL_COLOR = '#334155';
const WALL_ACCENT = '#475569';

const BasketView: React.FC<BasketViewProps> = ({ basket }) => {
  const { x, y, width, height } = basket;
  const wt = WALL_THICKNESS;

  return (
    <>
      <Defs>
        <LinearGradient id="wallGrad" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={WALL_COLOR} />
          <Stop offset="1" stopColor={WALL_ACCENT} />
        </LinearGradient>
      </Defs>

      {/* Basket background */}
      <Rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="rgba(15,23,42,0.85)"
        rx={4}
      />

      {/* Left wall */}
      <Rect x={x - wt} y={y} width={wt} height={height + wt} fill="url(#wallGrad)" rx={3} />

      {/* Right wall */}
      <Rect x={x + width} y={y} width={wt} height={height + wt} fill="url(#wallGrad)" rx={3} />

      {/* Floor */}
      <Rect x={x - wt} y={y + height} width={width + wt * 2} height={wt} fill={WALL_COLOR} rx={3} />

      {/* Danger line — cosmetic guide just below the basket rim */}
      <Line
        x1={x}
        y1={y + 4}
        x2={x + width}
        y2={y + 4}
        stroke="rgba(239,68,68,0.35)"
        strokeWidth={1.5}
        strokeDasharray="6,4"
      />
    </>
  );
};

export default React.memo(BasketView);
