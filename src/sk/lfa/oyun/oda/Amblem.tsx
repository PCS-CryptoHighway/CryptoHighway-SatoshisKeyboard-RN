/**
 * Odanın halkaları — CryptoHighway warp amblemi (Blok 563; iOS `FocusChamberEnvironment.chwEmblem`
 * + `ChwWarpEmblemView`, Core Animation).
 *
 * Üç halka (`dunya.ts › LOGO_*`, Logo.svg birebir): iç katı çember sabit; orta ve dış yaylar ZIT yönde
 * 82°/sn döner. Her dokunuş yönü çevirir (açı sürekli, sıçrama yok; 50 ms içinde ikinci sinyal tek
 * sayılır). Oyun dokunuşu (yüzey + TAP, iOS `.chwWarpPulse`) ayrıca «içine giriş» itkisi verir: opaklık
 * `+0,34·itki` yükselip τ 0,22 sn ile söner. Merkez: sayı yerinin ortası (iOS X60-548 hero merkezi).
 *
 * A-5 «katman»: yollar BİR KEZ çizilir (yalnız aksan / enerji / boy değişince). Dönüş, nefes ölçeği ve
 * opaklık yerel sürücüde dönüşümdür; hiçbir karede yol yeniden rasterlenmez.
 * Kapılar (iOS): «ambient» kapalı → amblem hiç çizilmez; Reduce Motion → çizilir ama dönmez.
 * Bilinen fark: iOS amblemde aksan gölgesi var (`shadow 0,3·e`, r 8·e); RN'de gölge yok (Android'de
 * renkli gölge için ek offscreen geçiş gerekir — sıcak ekranda yasak sınıfı).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  DONUS,
  LOGO_DIS,
  LOGO_IC,
  LOGO_ORTA,
  amblemCercevesi,
  amblemCizgisi,
  amblemOlcegi,
  amblemOpakligi,
  derinlikItkisi,
  derinlikSonumu,
  turSuresiMs,
} from './dunya';

let aktif: { dokunus: (derinlik: boolean) => void } | null = null;
/**
 * Dokunma yüzeyi ve ray hapları çağırır. `derinlik` = oyun vuruşu (iOS `triggerPump` → `.chwWarpPulse`);
 * öteki dokunuşlar yalnız yön çevirir (iOS `GlobalTapMonitor` → `.chwRingFlip`).
 */
export const amblemDokunus = (derinlik = true) => aktif?.dokunus(derinlik);

const Halka: React.FC<{ d: string; aksan: string; alfa?: number; cizgi: number; birlesim: 'miter' | 'round' }> = ({
  d, aksan, alfa = 1, cizgi, birlesim,
}) => (
  <Svg width="100%" height="100%" viewBox="0 0 32 32">
    <Path d={d} fill="none" stroke={aksan} strokeOpacity={alfa} strokeWidth={cizgi} strokeLinecap="round" strokeLinejoin={birlesim} />
  </Svg>
);

type Props = {
  w: number;
  merkezY: number;
  aksan: string;
  enerji: number;
  seviye: number;
  /** Dünya nefesi 0↔1 (iOS `breath`, 3,4 sn). */
  nefes: Animated.Value;
  /** Ortam döngüleri serbest mi (ambient açık + Reduce Motion kapalı). */
  ortam: boolean;
};

const AmblemIc: React.FC<Props> = ({ w, merkezY, aksan, enerji, seviye, nefes, ortam }) => {
  const cerceve = amblemCercevesi(w);
  // Çizgi pt cinsinden; 32 birimlik ızgaraya çevrilir (tuval `cerceve` pt).
  const cizgi = (amblemCizgisi(enerji) * 32) / cerceve;

  const aci = useRef(new Animated.Value(0)).current; // derece; orta +, dış −
  const taban = useRef(new Animated.Value(amblemOpakligi(enerji))).current;
  const derin = useRef(new Animated.Value(0)).current;
  const d = useRef({
    yon: 1,
    /** iOS `rotBase` / `lastFlip`: son kurulumdaki açı ve an; şimdiki açı zamandan hesaplanır (geri okuma yok). */
    taban: 0,
    kurulum: 0,
    donuyor: false,
    sonDokunus: -1,
    itki: 0,
    sonItki: 0,
    dongu: null as Animated.CompositeAnimation | null,
  }).current;
  const ortamRef = useRef(ortam);
  ortamRef.current = ortam;

  useEffect(() => {
    taban.setValue(amblemOpakligi(enerji));
  }, [enerji, taban]);

  useEffect(() => {
    /** iOS `anlikAci`: dönüyorsa taban + yön · hız · geçen süre, değilse taban (derece, 0–360). */
    const anlik = (t: number) => {
      const a = d.donuyor ? d.taban + d.yon * (DONUS.derecePerSn * (t - d.kurulum)) / 1000 : d.taban;
      return ((a % 360) + 360) % 360;
    };
    /** Sonsuz doğrusal dönüş `from` açısından (iOS `donusuKur`). Kapı kapalıysa o açıda durur. */
    const kur = (from: number, t: number) => {
      d.dongu?.stop();
      d.dongu = null;
      d.taban = from;
      d.kurulum = t;
      d.donuyor = ortamRef.current;
      aci.setValue(from);
      if (!d.donuyor) return;
      d.dongu = Animated.loop(
        Animated.timing(aci, { toValue: from + d.yon * 360, duration: turSuresiMs(), easing: Easing.linear, useNativeDriver: true }),
      );
      d.dongu.start();
    };
    const t0 = Date.now();
    kur(anlik(t0), t0);

    const ben = {
      dokunus: (derinlik: boolean) => {
        const t = Date.now();
        if (t - d.sonDokunus > DONUS.tekrarMs) {
          // iOS `flip`: şimdiki açıyı sabitle (sıçrama yok), sonra yönü çevir.
          d.sonDokunus = t;
          const a = anlik(t);
          d.yon = -d.yon;
          kur(a, t);
        }
        if (!derinlik) return;
        d.itki = derinlikItkisi(d.itki, (t - d.sonItki) / 1000);
        d.sonItki = t;
        derin.stopAnimation();
        derin.setValue(DONUS.derinlikPayi * d.itki);
        Animated.timing(derin, { toValue: 0, duration: DONUS.sonumSn * 1000, easing: derinlikSonumu, useNativeDriver: true }).start();
      },
    };
    aktif = ben;
    return () => {
      d.dongu?.stop();
      derin.stopAnimation();
      if (aktif === ben) aktif = null;
    };
  }, [ortam, aci, derin, d]);

  const ortaDonus = aci.interpolate({ inputRange: [-720, 720], outputRange: ['-720deg', '720deg'] });
  const disDonus = aci.interpolate({ inputRange: [-720, 720], outputRange: ['720deg', '-720deg'] });
  const olcek = nefes.interpolate({ inputRange: [0, 1], outputRange: [amblemOlcegi(0, seviye), amblemOlcegi(1, seviye)] });

  return (
    <Animated.View
      testID="lfa-oda-amblem"
      pointerEvents="none"
      style={[
        styles.kap,
        { width: cerceve, height: cerceve, left: w / 2 - cerceve / 2, top: merkezY - cerceve / 2 },
        { opacity: Animated.add(taban, derin), transform: [{ scale: olcek }] },
      ]}
    >
      <View key={`${aksan}-${cizgi.toFixed(4)}`} style={StyleSheet.absoluteFill}>
        <View testID="lfa-oda-amblem-ic" style={StyleSheet.absoluteFill}>
          <Halka d={LOGO_IC} aksan={aksan} alfa={0.9} cizgi={cizgi} birlesim="miter" />
        </View>
        <Animated.View testID="lfa-oda-amblem-orta" style={[StyleSheet.absoluteFill, { transform: [{ rotate: ortaDonus }] }]}>
          <Halka d={LOGO_ORTA} aksan={aksan} cizgi={cizgi} birlesim="round" />
        </Animated.View>
        <Animated.View testID="lfa-oda-amblem-dis" style={[StyleSheet.absoluteFill, { transform: [{ rotate: disDonus }] }]}>
          <Halka d={LOGO_DIS} aksan={aksan} cizgi={cizgi} birlesim="round" />
        </Animated.View>
      </View>
    </Animated.View>
  );
};

/** Memo: yalnız boy, merkez, aksan, faz enerjisi ya da kapı değişince çizilir — dokunuşta değil. */
export const Amblem = React.memo(AmblemIc);

const styles = StyleSheet.create({
  kap: { position: 'absolute' },
});
