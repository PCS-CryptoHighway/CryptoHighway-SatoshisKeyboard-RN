/**
 * Koç satırı (iOS `LFAPlayView.coachPrompt` L1996–2028 + `coachFont/Color/Tracking`).
 *
 * Sabit boylu kutu (28): metin girip çıkarken düzen titremez. Üç kademe: soft 12 kalın soluk ·
 * medium 13 siyah camgöbeği · hard 14 siyah kehribar (+ aynı renkte 0,55 parıltı). Giriş 0,3 sn
 * soluma + 6 yukarıdan (az hareket açıksa yalnız soluma). Arkada okunurluk halesi (130).
 * Yalnız bu yaprak motorun durumuna abone; dokunma yüzeyini delmez.
 */
import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Text } from '../../../harf/Metin';
import { useTema } from '../../../tema';
import { renk } from '../../../ekranlar/rehber/renk';
import { useAzHareket } from '../../../../hook/useAzHareket';
import { KOC_KUTU_BOYU } from './kocPayi';
import { KOC_HALE_YARICAP, OkunurlukHalesi } from './OkunurlukHalesi';
import type { KocMotoru, KocYogunlugu } from './motor';

export const KOC_YAZI: Record<KocYogunlugu, { punto: number; agirlik: '700' | '900'; renk: 'brandMuted' | 'brandCyan' | 'brandAmber'; aralik: number }> = {
  soft: { punto: 12, agirlik: '700', renk: 'brandMuted', aralik: 2.0 },
  medium: { punto: 13, agirlik: '900', renk: 'brandCyan', aralik: 2.5 },
  hard: { punto: 14, agirlik: '900', renk: 'brandAmber', aralik: 1.5 },
};
const GIRIS_MS = 300;
const CIKIS_MS = 350;
const GIRIS_KAYMA = -6;

export const KocSatiri: React.FC<{ motor: KocMotoru }> = ({ motor }) => {
  const t = useTema();
  const az = useAzHareket();
  const d = useSyncExternalStore(motor.abone, motor.oku, motor.oku);
  const gorunurluk = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(gorunurluk, {
      toValue: d.gorunur ? 1 : 0,
      duration: d.gorunur ? GIRIS_MS : CIKIS_MS,
      easing: d.gorunur ? Easing.in(Easing.ease) : Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [d.gorunur, gorunurluk]);

  const y = KOC_YAZI[d.yogunluk];
  const ton = renk(y.renk, t);
  const kayma = az ? 0 : gorunurluk.interpolate({ inputRange: [0, 1], outputRange: [GIRIS_KAYMA, 0] });

  return (
    <View testID="lfa-koc-kutu" pointerEvents="none" style={styles.kutu}>
      {d.metin ? (
        <Animated.View style={[styles.satir, { opacity: gorunurluk, transform: [{ translateY: kayma }] }]}>
          <OkunurlukHalesi yaricap={KOC_HALE_YARICAP} testID="lfa-koc-hale" />
          <Text
            testID="lfa-koc-metin"
            accessibilityElementsHidden={!d.gorunur}
            importantForAccessibility={d.gorunur ? 'yes' : 'no-hide-descendants'}
            numberOfLines={2}
            style={[
              styles.metin,
              { fontSize: y.punto, fontWeight: y.agirlik, color: ton, letterSpacing: y.aralik },
              d.yogunluk === 'hard' ? { textShadowColor: renk(y.renk, t, 0.55), textShadowRadius: 8 } : null,
            ]}
          >
            {d.metin}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  kutu: { height: KOC_KUTU_BOYU, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', overflow: 'visible' },
  satir: { paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  metin: { fontFamily: 'monospace', textAlign: 'center' },
});
