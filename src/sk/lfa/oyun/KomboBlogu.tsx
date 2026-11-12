/**
 * Kombo bloğu (X114-D4-1; iOS `LFAPlayView.comboDisplay` L1284–1437 + `comboTierSatiri` L1440–1483).
 *
 * - 80 pt kalın eş aralıklı rakam, kuşanılan aksanda (iOS `wornAccent`; `aksan.ts`).
 * - SIFIR YASASI: kombo 0'da rakam boş, ama 86 pt yer ayrılır — düzen zıplamaz.
 * - Kademe satırı (Blok 563, iOS X60-E C15): YERLEŞİMİ YALNIZ SAYI KUTUSU belirler. Boşta
 *   «◇ BEGIN THE WORK ◇» (`lfa.tier.idle`) kutunun ORTASINDA, nefes alan opaklıkla; oyunda
 *   «◇ SPARK ◇ 1/10» kutunun 6 pt ALTINA bindirilir. Etiket iOS `ComboTier` merdiveni (kademe adları
 *   kasıtlı EN), renk kuşanılan aksan (iOS «tier gökkuşağı kaldırıldı — tek dil»).
 *   Bilinen fark: iOS boştaki kazanılmış unvan plakası (`IdentityTitleNameplate`) RN'de yok (D4-7).
 * - Yalnız bu yaprak kombo'ya abone: dokunuşta ekran kökü yeniden çizilmez (iOS sıcak yol kuralı).
 * - Odanın aurası (D4-4, `oda/OdaAurasi`) kökte bu bloğun tepesine (`komboUstY`) göre konumlanır.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useLFAStore, selectCombo } from '../../../store/LFA/LFAStore';
import { KOMBO_BASAMAKLARI, basamakEtiketi, komboBasamagi } from '../../ekranlar/rehber/icerik';
import { KOMBO_HALE_YARICAP, OkunurlukHalesi } from './koc/OkunurlukHalesi';
import { useOyunYerlesimi } from './yerlesim';
import { useGiyilenAksan } from './aksan';
import { useHareketKapisi } from './hareket';
import { oyunT } from './dil';

export const RAKAM_PUNTO = 80;
export const RAKAM_YERI = 86;
/**
 * Punto basamak sayısından (ölçüm yok): `adjustsFontSizeToFit` Android'de her değer değişiminde
 * metni yeniden ölçüyordu — D4-0 betiğiyle janky %78–82, yavaş UI 18–22 (sıcak yol). Eş aralıklı
 * yazıda bir basamak ≈ 0,6 em; 6 basamağa dek 80, üstünde genişliğe sığacak kadar küçülür.
 */
const SIGAN_GENISLIK = 360;
export const rakamPuntosu = (kombo: number): number => {
  const basamak = Math.max(1, String(Math.max(0, Math.floor(kombo))).length);
  return Math.min(RAKAM_PUNTO, Math.floor(SIGAN_GENISLIK / (basamak * 0.6)));
};

/** iOS `ComboTier.tracking` — 0 idle … 10 absolute. */
export const KADEME_ARALIGI = [3, 3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5, 5, 5] as const;
/** iOS `idleSubtitleBreath`: 0,45 ↔ 0,85, 2,4 sn easeInOut (ortam kapılı; kapalıyken 0,45). */
export const BOSTA_NEFES = { taban: 0.45, tepe: 0.85, yarimSn: 2.4 } as const;
/** iOS kademe satırı: etiket 11 pt · rozet 7 pt; etiket aksanı oyunda 0,85, basamak 0,30. */
export const KADEME_PUNTO = 11;
export const BASAMAK_PUNTO = 7;
export const KADEME_ALFA = 0.85;
export const BASAMAK_ALFA = 0.3;
/** Oyunda satır sayı kutusunun 6 pt altına BİNDİRİLİR (iOS X60-E C15): yerleşime girmez, sayı zıplamaz. */
export const KADEME_ARASI = 6;

/** Boştayken nefes alan opaklık (iOS `idleSubtitleBreath`), yerel sürücüde. */
const useBostaNefes = (): Animated.Value => {
  const { ortam } = useHareketKapisi();
  const v = useRef(new Animated.Value(BOSTA_NEFES.taban)).current;
  useEffect(() => {
    v.setValue(BOSTA_NEFES.taban);
    if (!ortam) return;
    const git = (to: number) =>
      Animated.timing(v, { toValue: to, duration: BOSTA_NEFES.yarimSn * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    const d = Animated.loop(Animated.sequence([git(BOSTA_NEFES.tepe), git(BOSTA_NEFES.taban)]));
    d.start();
    return () => d.stop();
  }, [ortam, v]);
  return v;
};

/** iOS `comboTierSatiri`: «◇ ETİKET ◇» + «n/10» rozeti, kuşanılan aksanda; arkasında okunurluk halesi (r 90). */
const KademeSatiri: React.FC<{ basamak: number; aksan: string; etiketOpaklik: Animated.Value | number }> = ({
  basamak, aksan, etiketOpaklik,
}) => {
  const etiket = basamak === 0 ? oyunT('lfa.tier.idle') : KOMBO_BASAMAKLARI[basamak - 1].etiket;
  return (
    <View testID="lfa-oyun-kademe" style={styles.kademe}>
      {/* X97 #13: etiket merkez halede kaybolmasın — okunurluk zemini (iOS 90). */}
      <OkunurlukHalesi yaricap={KOMBO_HALE_YARICAP} testID="lfa-oyun-kademe-hale" />
      <Animated.View style={{ opacity: etiketOpaklik }}>
        <Text
          testID="lfa-oyun-kademe-etiket"
          numberOfLines={1}
          style={[styles.kademeEtiket, { color: aksan, letterSpacing: KADEME_ARALIGI[basamak] }]}
        >
          {etiket}
        </Text>
      </Animated.View>
      {basamak > 0 ? (
        <Text testID="lfa-oyun-kademe-basamak" style={[styles.basamak, { color: aksan, opacity: BASAMAK_ALFA }]}>
          {basamakEtiketi(basamak)}
        </Text>
      ) : null}
    </View>
  );
};

export const KomboBlogu: React.FC = () => {
  const aksan = useGiyilenAksan();
  const kombo = useLFAStore(selectCombo);
  const basamak = komboBasamagi(kombo);
  const nefes = useBostaNefes();

  return (
    <View
      testID="lfa-oyun-kombo"
      pointerEvents="none"
      style={styles.kutu}
      // X107 — koç satırının tavanı: sayı bloğunun tepesi (kök koordinatı; yalnız yerleşimde yazılır).
      onLayout={e => useOyunYerlesimi.getState().komboOlc(e.nativeEvent.layout.y)}
    >
      <View style={styles.rakamYeri}>
        <Text
          testID="lfa-oyun-kombo-rakam"
          style={[styles.rakam, { color: aksan, fontSize: rakamPuntosu(kombo) }]}
          numberOfLines={1}
        >
          {kombo > 0 ? String(kombo) : ''}
        </Text>
        {/* X60-E (C15): BOŞTA etiket sayı kutusunun (= hale ve halkaların) MERKEZİNDE, nefes alan opaklıkla. */}
        {basamak === 0 ? (
          <View testID="lfa-oyun-bosta" style={styles.ortada}>
            <KademeSatiri basamak={0} aksan={aksan} etiketOpaklik={nefes} />
          </View>
        ) : null}
      </View>
      {/* OYUNDA: sayı kutusunun 6 pt ALTINA bindirilir; hero yerinde kalır. */}
      {basamak > 0 ? (
        <View style={styles.altta}>
          <KademeSatiri key={basamak} basamak={basamak} aksan={aksan} etiketOpaklik={KADEME_ALFA} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  kutu: { alignItems: 'center' },
  rakamYeri: { minHeight: RAKAM_YERI, justifyContent: 'center', alignSelf: 'stretch', alignItems: 'center' },
  rakam: { fontWeight: '900', fontFamily: 'monospace', fontVariant: ['tabular-nums'] },
  ortada: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  altta: { position: 'absolute', top: RAKAM_YERI + KADEME_ARASI, left: 0, right: 0, alignItems: 'center' },
  kademe: { flexDirection: 'row', alignItems: 'center', gap: 4, overflow: 'visible' },
  kademeEtiket: { fontSize: KADEME_PUNTO, fontWeight: '900', fontFamily: 'monospace' },
  basamak: { fontSize: BASAMAK_PUNTO, fontWeight: '900', fontFamily: 'monospace', letterSpacing: 1 },
});
