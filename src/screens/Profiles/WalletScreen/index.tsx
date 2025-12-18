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
import WalletHeader from './WalletHeader';
import { useTranslation } from 'react-i18next';
const WalletScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);
  const { data: wallet } = useWallet();
  const { t } = useTranslation();
  const tabs = [t('walletScreen.playMoney')];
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
      <WalletHeader />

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
        coinName="USD"
        coinPrice={wallet?.usdBalance ?? '0'}
        tetherPrice={`${wallet?.usdBalance ?? '0'} USD`}
        pnl={wallet?.pnl.usd.amount ?? '0'}
        averagePrice="10000"
      />
      <CryptoCard
        coinSymbol="GOLD"
        coinName="GOLD"
        coinPrice={wallet?.goldBalance ?? '0'}
        tetherPrice={`${wallet?.goldBalance ?? '0'} GOLD`}
        pnl={wallet?.pnl.gold.amount ?? '0'}
        averagePrice="10000"
      />
    </View>
  );
};

export default WalletScreen;
