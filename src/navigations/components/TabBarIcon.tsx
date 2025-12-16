import Game from '../../assets/icons/game.svg';
import Silkroad from '../../assets/icons/silkroad.svg';
import Market from '../../assets/icons/market.svg';
import Signal from '../../assets/icons/signal.svg';
import CryptoHighway from '../../assets/icons/cryptohighway.svg';
import X from '../../assets/icons/cancel.svg';
import LFAIcon from '../../assets/icons/lfa.svg';
import { View } from 'react-native';
import { COLORS } from '../../theme/colors';
import { verticalScale } from '../../utils/metrics';
import React from 'react';

type TabBarIconProps = {
  focused: boolean;
  size: number;
  color: string;
  icon:
    | 'game'
    | 'silkroad'
    | 'market'
    | 'signal'
    | 'cryptohighway'
    | 'cancel'
    | 'lfa';
};

const TabBarIcon: React.FC<TabBarIconProps> = ({
  focused,
  color,
  icon,
  size,
}) => {
  switch (icon) {
    case 'cancel':
      return (
        <View
          style={{
            backgroundColor: COLORS.white,
            height: verticalScale(56),
            width: verticalScale(56),
            borderRadius: verticalScale(56 / 2),
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <X width={verticalScale(12)} height={verticalScale(12)} />
        </View>
      );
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
            marginTop: -verticalScale(14 + 24),
            paddingTop: 4,
          }}
        >
          <Silkroad
            width={verticalScale(24)}
            height={verticalScale(24)}
            fill={COLORS.black}
          />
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
            marginTop: -verticalScale(26 + 15),
          }}
        >
          <CryptoHighway
            width={verticalScale(32)}
            height={verticalScale(32)}
            stroke={COLORS.black}
          />
        </View>
      );
    case 'lfa':
      // Renk: React Navigation `color` prop'u üzerinden geliyor
      // inactive: theme.colors.onBackground (~#86868B)
      // active: theme.colors.primary
      return <LFAIcon stroke={color} width={size} height={size} />;
    default:
      return null;
  }
};

export default React.memo(TabBarIcon);
