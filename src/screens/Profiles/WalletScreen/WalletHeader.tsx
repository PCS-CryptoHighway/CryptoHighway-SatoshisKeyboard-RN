import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useWallet } from '../../../hook/profile/profile.hook';
import Spacer from '../../../components/Spacer';

const WalletHeader: React.FC = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { data: wallet } = useWallet();
  // btcBalance removed - showing usdBalance as main header value
  const usdBalance = wallet?.usdBalance ?? '0';
  return (
    <View style={styles.container}>
      <Text style={[styles.description, { color: theme.colors.text.muted }]}>
        {t('walletScreen.header.description')}
      </Text>
      <Spacer height={verticalScale(10)} />
      <View style={styles.btcBalanceContainer}>
        <Text style={[styles.btcBalance, { color: theme.colors.onBackground }]}>
          {usdBalance}
        </Text>
        <Spacer width={horizontalScale(16)} />
        <Text
          style={[
            styles.btcBalanceSymbol,
            { color: theme.colors.onBackground },
          ]}
        >
          USD
        </Text>
      </View>
      <Spacer height={verticalScale(10)} />
      <Text style={[styles.todayPnl, { color: theme.colors.onBackground }]}>
        {t('walletScreen.header.todayPnl')}
      </Text>
    </View>
  );
};

export default React.memo(WalletHeader);

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  btcBalanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btcBalance: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(32),
  },
  btcBalanceSymbol: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  todayPnl: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
});
