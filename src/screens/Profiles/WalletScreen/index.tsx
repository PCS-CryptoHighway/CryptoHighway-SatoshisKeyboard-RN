import { View, Text } from 'react-native';
import React, { useState } from 'react';
import styles from './styles';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import BackHeader from '../../../components/BackHeader';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import UnderlineSegmentedPickerWithoutFrame from '../SalesHistoryScreen/UnderlineSegmentedPickerWithoutFrame';
import CryptoCard from './CryptoCard';
import { useWallet } from '../../../hook/profile/profile.hook';
const WalletScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);
  const { data: wallet, isLoading: isWalletLoading } = useWallet();
  const tabs = ['Play Money'];
  const btcBalance = wallet?.btcBalance ?? '0';
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={null}
      />
      <BackHeader
        onPress={() => navigation.goBack()}
        style={{
          paddingHorizontal: horizontalScale(16),
          paddingTop: verticalScale(16),
        }}
      />

      <View
        style={{
          paddingHorizontal: horizontalScale(16),
          marginTop: verticalScale(10),
        }}
      >
        <UnderlineSegmentedPickerWithoutFrame
          selection={selectedTab}
          items={tabs}
          onSelectionChange={setSelectedTab}
        />
      </View>

      <CryptoCard
        coinSymbol="USD"
        coinName="Bitcoin"
        coinPrice="10000"
        tetherPrice="10000"
        pnl="1000"
        averagePrice="10000"
      />
    </View>
  );
};

export default WalletScreen;
