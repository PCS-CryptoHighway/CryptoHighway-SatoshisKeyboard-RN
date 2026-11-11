/**
 * Düşen vuruş beyanı (X114-D4-5; iOS `LFAPlayView` L776–787 `lfaOutboxDrops` → `realizePop`).
 *
 * Bağlantı 25 sn'den uzun koptuysa kuyruktaki eski vuruşlar sunucuya gidemez (sunucu ±30 sn dışını
 * reddeder). Kaybın kendisi değil, GİZLİ olması kusurdur (iOS 20.40): oyuncuya söylenir. Ton bir
 * BEYAN: soluk (`rdlSolukAcik`), sessiz, titreşimsiz; suçlama ve «tekrar dene» yok. Metin iOS
 * çoğulu `lfa.outbox.dropped` (D4-2 tablosu). Yalnız oyun ekranı açıkken (iOS ile aynı).
 *
 * iOS bunu `realizePop` (.subtle, .loss) kaplamasıyla çizer; RN'de o kaplama D4-6'da gelir — o güne
 * dek bu satır aynı metni, aynı tonda gösterir. Dokunuşu delmez.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema } from '../../tema';
import { lfaDusenVurusDinle } from '../../../store/LFA/lfaSoket';
import { oyunCogul } from './dil';

export const DUSEN_TUTUS_MS = 2400;
const GIRIS_MS = 220;
const CIKIS_MS = 450;

export const DusenVurusSatiri: React.FC = () => {
  const t = useTema();
  const [metin, setMetin] = useState('');
  const gorunurluk = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let sure: ReturnType<typeof setTimeout> | null = null;
    const birak = lfaDusenVurusDinle(n => {
      setMetin(oyunCogul('lfa.outbox.dropped', n, n));
      if (sure) clearTimeout(sure);
      Animated.timing(gorunurluk, { toValue: 1, duration: GIRIS_MS, useNativeDriver: true }).start();
      sure = setTimeout(() => {
        sure = null;
        Animated.timing(gorunurluk, { toValue: 0, duration: CIKIS_MS, useNativeDriver: true }).start();
      }, DUSEN_TUTUS_MS);
    });
    return () => {
      birak();
      if (sure) clearTimeout(sure);
    };
  }, [gorunurluk]);

  if (!metin) return null;
  return (
    <Animated.View testID="lfa-dusen-vurus" pointerEvents="none" style={[styles.kap, { opacity: gorunurluk }]}>
      <Text testID="lfa-dusen-vurus-metin" style={[styles.metin, { color: t.renk.soluk }]}>
        {metin}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  kap: { position: 'absolute', left: 24, right: 24, bottom: 24, alignItems: 'center' },
  metin: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
