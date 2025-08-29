import Game from '../../assets/icons/game.svg';
import Silkroad from '../../assets/icons/silkroad.svg';
import Market from '../../assets/icons/market.svg';
import { View } from 'react-native';
import { COLORS } from '../../theme/colors';
import { verticalScale } from '../../utils/metrics';

type TabBarIconProps = {
  focused: boolean;
  size: number;
  color: string;
  icon: 'game' | 'silkroad' | 'market';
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
    default:
      return null;
  }
};

export default TabBarIcon;
