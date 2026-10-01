import { View, Text, Image } from 'react-native';
import React from 'react';
import AppContainer from '../../components/AppContainer';
import Button from '../../components/Button';
import { IMAGES } from '../../constants/images';
import { useTranslation } from 'react-i18next';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import styles from './styles';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
// TODO: Solana entegrasyonu ileriki update'de aktif edilecek
// @ts-expect-error — module henüz implement edilmedi
import { signChallenge } from '../../services/solana/mwa';
// @ts-expect-error — module henüz implement edilmedi
import { linkSolanaWallet } from '../../services/solana/solana.service';

const LinkSolanaWalletScreen = () => {
  const { t } = useTranslation(undefined, { keyPrefix: 'linkSolanaWallet' });
  const r = useRenk();

  const handleConnect = async () => {
    try {
      const { publicKey, signature, challengeId } = await signChallenge();
      const { data: linkData } = await linkSolanaWallet({
        challengeId: challengeId,
        publicKey: publicKey,
        signature: signature,
      });
      console.log('linkSolanaWallet response', linkData);
      if (linkData.linked) {
        console.log('✅ Wallet linked');
      } else {
        console.log('❌ Wallet link failed');
      }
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
        <Text style={[styles.title, { color: r('metin', K.white2) }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(22)} />
        <Text style={[styles.subtitle, { color: r('metin', K.white2) }]}>
          {t('subtitle')}
        </Text>
      </View>
      <Button
        label={t('button')}
        onPress={() => {
          handleConnect();
        }}
        color={[r('vurgu', K.surfaceDark), r('vurguUstu', K.white)]}
      />
    </AppContainer>
  );
};

export default LinkSolanaWalletScreen;
