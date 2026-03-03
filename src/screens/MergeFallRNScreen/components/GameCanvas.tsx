import React from 'react';
import { Svg } from 'react-native-svg';
import { Dimensions, StyleSheet } from 'react-native';
import BasketView from './BasketView';
import CoinCircle from './CoinCircle';
import DropGuide from './DropGuide';
import { useMergeFallRNStore } from '../stores/mergeFallRNStore';
import { BasketLayout } from '../types/game.types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GameCanvasProps {
  basket: BasketLayout;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ basket }) => {
  const renderCoins = useMergeFallRNStore(s => s.renderCoins);
  const mergingIds = useMergeFallRNStore(s => s.mergingIds);
  const dropX = useMergeFallRNStore(s => s.dropX);
  const currentTier = useMergeFallRNStore(s => s.currentTier);
  const gameStatus = useMergeFallRNStore(s => s.gameStatus);

  return (
    <Svg
      width={SCREEN_WIDTH}
      height={SCREEN_HEIGHT}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <BasketView basket={basket} />

      <DropGuide
        dropX={dropX}
        currentTier={currentTier}
        basket={basket}
        visible={gameStatus === 'idle'}
      />

      {renderCoins.map(coin => (
        <CoinCircle
          key={coin.id}
          id={coin.id}
          x={coin.x}
          y={coin.y}
          radius={coin.radius}
          color={coin.color}
          symbol={coin.symbol}
          name={coin.name}
          tier={coin.tier}
          merging={mergingIds.has(coin.id)}
        />
      ))}
    </Svg>
  );
};

export default React.memo(GameCanvas);
