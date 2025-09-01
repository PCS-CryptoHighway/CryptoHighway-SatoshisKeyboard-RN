import Game from '../../assets/icons/game.svg';
import Silkroad from '../../assets/icons/silkroad.svg';
import Market from '../../assets/icons/market.svg';
import Signal from '../../assets/icons/signal.svg';
import CryptoHighway from '../../assets/icons/cryptohighway.svg';
import { View } from 'react-native';
import { COLORS } from '../../theme/colors';
import { verticalScale } from '../../utils/metrics';
import React from 'react';

type TabBarIconProps = {
  focused: boolean;
  size: number;
  color: string;
  icon: 'game' | 'silkroad' | 'market' | 'signal' | 'cryptohighway';
};

const TabBarIcon: React.FC<TabBarIconProps> = ({
  focused,
  color,
  icon,
  size,
}) => {
  switch (icon) {
    case 'game':
      return <Game fill={color} width={size} height={size} />;
    case 'silkroad':
      return (
        <View
          style={{
            backgroundColor: COLORS.primary,
            height: verticalScale(56),
            width: verticalScale(56),
            borderRadius: verticalScale(56 / 2),
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: -verticalScale(30),
            paddingTop: 4,
          }}
        >
          <Silkroad width={verticalScale(24)} height={verticalScale(24)} />
        </View>
      );
    case 'market':
      return <Market fill={color} width={size} height={size} />;
    case 'signal':
      return <Signal stroke={color} width={size} height={size} />;
    case 'cryptohighway':
      return (
        <View
          style={{
            backgroundColor: COLORS.secondary,
            height: verticalScale(56),
            width: verticalScale(56),
            borderRadius: verticalScale(56 / 2),
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: -verticalScale(30),
          }}
        >
          <CryptoHighway width={verticalScale(32)} height={verticalScale(32)} />
        </View>
      );
    default:
      return null;
  }
};

export default React.memo(TabBarIcon);
