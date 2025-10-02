import { View, Text, Image } from 'react-native';
import React from 'react';
import AppContainer from '../../components/AppContainer';
import Button from '../../components/Button';
import { IMAGES } from '../../constants/images';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import {
  authorizeSolanaWallet,
  signChallenge,
} from '../../services/solana/mwa';
import {
  createSolanaWalletChallenge,
  linkSolanaWallet,
} from '../../services/solana/solana.service';

const LinkSolanaWalletScreen = () => {
  const { t } = useTranslation(undefined, { keyPrefix: 'linkSolanaWallet' });
  const { theme } = useTheme();

  const handleConnect = async () => {
    try {
      const result = await authorizeSolanaWallet();
      const { data } = await createSolanaWalletChallenge({
        publicKey: result.accounts[0].address,
      });
      const { signature, publicKey } = await signChallenge(data.message);
      const { data: linkData } = await linkSolanaWallet({
        challengeId: data.challengeId,
        publicKey: publicKey,
        signature: signature,
      });
      console.log('linkSolanaWallet response', linkData);
    } catch (e) {
      console.error('❌ Wallet connect failed:', e);
    }
  };

  return (
    <AppContainer paddingHorizontal={horizontalScale(22)}>
      <View style={styles.container}>
        <Spacer height={verticalScale(160)} />
        <Image source={IMAGES.wallet} style={styles.walletImage} />
        <Spacer height={verticalScale(80)} />
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(22)} />
        <Text style={[styles.subtitle, { color: theme.colors.onBackground }]}>
          {t('subtitle')}
        </Text>
      </View>
      <Button
        label={t('button')}
        onPress={() => {
          handleConnect();
        }}
        color={[theme.colors.surface, theme.colors.onSurface]}
      />
    </AppContainer>
  );
};

export default LinkSolanaWalletScreen;
