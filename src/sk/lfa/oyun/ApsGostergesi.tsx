/**
 * APS göstergesi (Blok 563; iOS `LFAPlayView.apsReadout` L1148–1165, oyun alanının sağ üst köşesi).
 *
 * «[12] APS»: 16 pt kalın eş aralıklı sayı (ısı rengi, `aps.ts › apsRengi`) + `etiket.aps` (`satir`
 * rolü, soluk), tek taban çizgisinde (iOS X60-E C14). Sıfırda 0,25 opaklık, 0,3 sn easeInOut.
 * Yer: iOS oyun alanı kare (`aspectRatio 1`, yatay 16 pay) ve sayı bloğu karenin ortasında; gösterge
 * karenin tepesinden 12, sağından 20 içeride. RN'de karenin merkezi = sayı yerinin ortası
 * (`yerlesim.komboUstY` + 43), kenarı `oda.w − 32`.
 * Sıcak yol: vuruş yalnız damga yazar (`apsKaydet`); bu yaprak 5 Hz okur, sayı değişmediyse çizmez.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema } from '../../tema';
import { SkYazi } from '../../kabuk/SkYazi';
import { renk } from '../../ekranlar/rehber/renk';
import { oyunT } from './dil';
import { useOyunYerlesimi } from './yerlesim';
import { RAKAM_YERI } from './KomboBlogu';
import { APS_BOS_OPAKLIK, APS_TAZELEME_MS, apsRengi, apsSay } from './aps';

export const OYUN_ALANI_PAYI = 16;
export const APS_UST = 12;
export const APS_SAG = 20;

export const ApsGostergesi: React.FC = () => {
  const t = useTema();
  const oda = useOyunYerlesimi(s => s.oda);
  const komboUstY = useOyunYerlesimi(s => s.komboUstY);
  const [aps, setAps] = useState(0);
  const o = useRef(new Animated.Value(APS_BOS_OPAKLIK)).current;

  useEffect(() => {
    const tik = setInterval(() => {
      const n = apsSay();
      setAps(e => (e === n ? e : n));
    }, APS_TAZELEME_MS);
    return () => clearInterval(tik);
  }, []);

  const bos = aps === 0;
  useEffect(() => {
    const a = Animated.timing(o, { toValue: bos ? APS_BOS_OPAKLIK : 1, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [bos, o]);

  if (!oda || komboUstY === null) return null;
  const kenar = oda.w - 2 * OYUN_ALANI_PAYI;
  const kareUst = komboUstY + RAKAM_YERI / 2 - kenar / 2;
  return (
    <Animated.View
      testID="lfa-oyun-aps"
      pointerEvents="none"
      style={[styles.kutu, { top: kareUst + APS_UST, right: OYUN_ALANI_PAYI + APS_SAG, opacity: o }]}
    >
      <Text testID="lfa-oyun-aps-sayi" style={[styles.sayi, { color: renk(apsRengi(aps), t) }]}>
        {String(aps)}
      </Text>
      <SkYazi rol="satir" renk={t.renk.soluk} numberOfLines={1}>{oyunT('etiket.aps')}</SkYazi>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  kutu: { position: 'absolute', flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  sayi: { fontSize: 16, fontWeight: '900', fontFamily: 'monospace', fontVariant: ['tabular-nums'] },
});
