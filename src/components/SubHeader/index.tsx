import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import React, { useMemo } from 'react';
import LeftCard from './LeftCard';
import Signal from '../../assets/icons/signal.svg';
import Ellipse from '../../assets/icons/ellipse.svg';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import CurrencyCard from './CurrencyCard';
import { useWallet } from '../../hook/profile/profile.hook';
import { formatNumberShort } from '../../utils/price';
import { usePresence } from '../../hook/usePresence';
import { SilkroadTabParamList } from '../../navigations/types';
import { useNavigation, NavigationProp } from '@react-navigation/native';

type SubHeaderProps = {
  style?: StyleProp<ViewStyle>;
};

const SubHeader: React.FC<SubHeaderProps> = ({ style }) => {
  const { theme } = useTheme();

  const onlineCount = usePresence();

  const navigation = useNavigation<NavigationProp<SilkroadTabParamList>>();

  const { data: wallet, isLoading, isError } = useWallet();

  // Loading durumunda kısa placeholder; error’da da '-' gösterelim
  const formatBalance = (value?: string | null) => {
    if (!value) return '-';
    return formatNumberShort(value);
  };

  const usdText = isLoading ? '...' : formatBalance(wallet?.usdBalance);

  return (
    <View style={[styles.container, style]}>
      <View
        style={{
          flexDirection: 'row',
          paddingVertical: verticalScale(3),
          gap: horizontalScale(8),
        }}
      >
        <LeftCard
          icon={
            <Signal
              fill={theme.colors.text.muted2}
              width={horizontalScale(13)}
              height={horizontalScale(13)}
            />
          }
          number="+097"
          onPress={() => navigation.navigate('Signal')}
        />
        <LeftCard
          icon={
            <Ellipse
              fill={theme.colors.text.muted2}
              width={horizontalScale(8)}
              height={horizontalScale(8)}
            />
          }
          number={onlineCount !== null ? onlineCount.toString() : '-'}
          onPress={() => navigation.navigate('Leaderboard')}
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="USD"
          number={usdText}
        />
      </View>
    </View>
  );
};

export default React.memo(SubHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    height: verticalScale(30),
  },
  border: {
    borderRightWidth: 1,
  },
});
