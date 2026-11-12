/**
 * The Reader — LFA seansının ustası (X114-D4-4; iOS `ReaderFigure` .kapuson + `ReaderPresence`).
 *
 * A-5 kararı (`A5-SKIA-SVG-NOTU-2026-11-11.md`): kurulu `react-native-svg` + «katman» tekniği.
 * · Yollar BİR KEZ çizilir (yalnız oda boyu ya da aksan değişince); react-native-svg Android'de çizimi
 *   kendi bitmap'inde tutar, dönüşüm/opaklık onu yeniden rasterlemez. Ek donanım dokusu
 *   (`renderToHardwareTextureAndroid`) KONMAZ — ölçüldü (emülatör boşta, usta + aura): dokulu p50 48 ms,
 *   yavaş UI 154; dokusuz p50 23 ms, yavaş UI 0, janky %0 (`D4-kare/d44/kare-zamani-ayir.tsv`).
 * · Nefes, salınım, faz ölçeği/opaklığı/kalkışı ve göz parıltısı yalnız dönüşüm ve opaklıktır,
 *   yerel sürücüyle (native driver) oynar. Hiçbir karede yol yeniden rasterlenmez (A-5: +16 ms).
 * · Faz yaprakta okunur (dize seçici): kombo saydıkça usta yeniden çizilmez.
 *
 * Bilinen farklar (iOS → RN, Reader görsel kabulü):
 * · Nefes iOS'ta yalnız kapüşonun alt köşelerini ±%2 açar; katmanda tüm figür yatayda ±%2.
 * · Salınım iOS'ta omuz tabanını sabit bırakır; katmanda tüm figür ±2 pt.
 * · K29 bakış (eğimle gezen göz) yok: RN'de hareket sensörü paketi yok; göz kuyu ortasında,
 *   iOS simülatörüyle aynı (orada da bakış 0). K32 nadir onay (baş eğme) D4-6 töreniyle gelir.
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_RENGI } from '../../../ekranlar/salon/kimlik';
import { useTema } from '../../../tema';
import { selectLfaFazi, useOyunYerlesimi, ustaUstY, type OdaBoyu } from '../yerlesim';
import { PANEL_YAYI, durust, useHareketKapisi } from '../hareket';
import {
  FAZ_VARLIGI,
  NABIZ,
  USTA_MUREKKEP,
  dayanakOtelemesi,
  kapusonGeometrisi,
  turMs,
} from './olcu';

/** Yarım tur ileri, yarım tur geri, sinüs eğrisiyle: değer 0↔1 (yerel sürücü). */
const dongu = (v: Animated.Value, ms: number) =>
  Animated.loop(
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: ms / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]),
  );

/** Durgun kare: iOS `paused` hâli t = 0 — nefes 1, salınım 0, göz yarı parıltı. */
const DURGUN = 0.5;

/** Kapüşon + yüz kuyusu + omuzlar + kenar ışığı. Yalnız boy ve aksan değişince çizilir. */
const Govde = React.memo<{ oda: OdaBoyu; aksan: string; ustY: number }>(({ oda, aksan, ustY }) => {
  const g = kapusonGeometrisi(oda, ustY);
  return (
    <Svg width={oda.w} height={oda.h}>
      <Defs>
        <LinearGradient id="usta-kapuson" x1="0" y1={g.tepeY} x2="0" y2={g.kapusonAlt} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={USTA_MUREKKEP} stopOpacity={0.9} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.92} />
        </LinearGradient>
        <LinearGradient id="usta-omuz" x1="0" y1={g.omuzUst} x2="0" y2={g.omuzAlt} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={USTA_MUREKKEP} stopOpacity={0.85} />
          <Stop offset="1" stopColor={USTA_MUREKKEP} stopOpacity={0.35} />
        </LinearGradient>
      </Defs>
      {/* iOS çizim sırası: kapüşon (+ kenar) → yüz kuyusu → omuzlar → omuz kenar ışığı. */}
      <Path d={g.kapuson} fill="url(#usta-kapuson)" stroke={aksan} strokeOpacity={0.7} strokeWidth={1.4} />
      <Ellipse cx={g.yuz.cx} cy={g.yuz.cy} rx={g.yuz.rx} ry={g.yuz.ry} fill="#000000" fillOpacity={0.95} />
      <Path d={g.omuz} fill="url(#usta-omuz)" />
      <Path d={g.kenar} stroke={aksan} strokeOpacity={0.4} strokeWidth={1.1} fill="none" />
    </Svg>
  );
});

/** Göz: aksan halesi + yumuşak beyaz çekirdek; parıltısı katman opaklığıdır. */
const Goz = React.memo<{ oda: OdaBoyu; aksan: string; ustY: number }>(({ oda, aksan, ustY }) => {
  const { goz } = kapusonGeometrisi(oda, ustY);
  return (
    <Svg width={oda.w} height={oda.h}>
      <Defs>
        <RadialGradient id="usta-goz" cx={goz.cx} cy={goz.cy} r={goz.hale} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={aksan} stopOpacity={0.5} />
          <Stop offset="1" stopColor={aksan} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={goz.cx} cy={goz.cy} rx={goz.hale} ry={goz.hale} fill="url(#usta-goz)" />
      <Ellipse cx={goz.cx} cy={goz.cy} rx={goz.cekirdekRx} ry={goz.cekirdekRy} fill="#FFFFFF" fillOpacity={0.9} />
    </Svg>
  );
});

const UstaIc: React.FC = () => {
  const oda = useOyunYerlesimi(s => s.oda);
  const ustY = ustaUstY(useOyunYerlesimi(s => s.lentoAltY));
  const faz = useLFAStore(selectLfaFazi);
  const hat = useSecimler(s => s.yururluk);
  const vurgu = useTema().renk.vurgu;
  // iOS: `cfg?.accent ?? .brandCyan` — kuşanılan hattın rengi, yoksa nötr odanın vurgusu.
  const aksan = hat ? HAT_RENGI[hat] : vurgu;
  const { az, hareket, ortam } = useHareketKapisi();

  const ilk = FAZ_VARLIGI[faz];
  const olcek = useRef(new Animated.Value(ilk.olcek)).current;
  const opaklik = useRef(new Animated.Value(ilk.opaklik)).current;
  const kalkis = useRef(new Animated.Value(ilk.kalkis)).current;
  const nefes = useRef(new Animated.Value(DURGUN)).current;
  const salinim = useRef(new Animated.Value(DURGUN)).current;
  const parilti = useRef(new Animated.Value(DURGUN)).current;

  // Faz yaklaşması — COARSE (faz frekansı, dokunuş değil). iOS `.animation(honest(panel), value: phase)`.
  useEffect(() => {
    const v = FAZ_VARLIGI[faz];
    const git = (a: Animated.Value, to: number) =>
      durust(a, to, { az, hareket }, () => Animated.spring(a, { toValue: to, ...PANEL_YAYI, useNativeDriver: true }));
    const parca = [git(olcek, v.olcek), git(opaklik, v.opaklik), git(kalkis, v.kalkis)].filter(
      (x): x is Animated.CompositeAnimation => x !== null,
    );
    const anim = Animated.parallel(parca);
    anim.start();
    return () => anim.stop();
  }, [faz, az, hareket, olcek, opaklik, kalkis]);

  // Ortam nabızları: yalnız ambient açık + Reduce Motion kapalı; değilse durgun kare.
  useEffect(() => {
    if (!ortam) {
      nefes.setValue(DURGUN);
      salinim.setValue(DURGUN);
      parilti.setValue(DURGUN);
      return;
    }
    const d = [
      dongu(nefes, turMs(NABIZ.nefesHiz)),
      dongu(salinim, turMs(NABIZ.salinimHiz)),
      dongu(parilti, turMs(NABIZ.gozHiz)),
    ];
    d.forEach(x => x.start());
    return () => d.forEach(x => x.stop());
  }, [ortam, nefes, salinim, parilti]);

  const donusum = useMemo(() => {
    if (!oda) return null;
    const dy = dayanakOtelemesi(ustY, oda.h / 2);
    const bob = salinim.interpolate({ inputRange: [0, 1], outputRange: [-NABIZ.salinimPt, NABIZ.salinimPt] });
    // Faz kalkışı ölçekten sonra (iOS `.offset(y: lift)`), ölçek kapüşon tepesinden (iOS anchor ustY).
    const faz_ = [{ translateY: kalkis }, { translateY: dy }, { scale: olcek }, { translateY: -dy }, { translateY: bob }];
    return {
      govde: [...faz_, { scaleX: nefes.interpolate({ inputRange: [0, 1], outputRange: [1 - NABIZ.nefesGenlik, 1 + NABIZ.nefesGenlik] }) }],
      goz: faz_,
      gozOpaklik: Animated.multiply(opaklik, parilti.interpolate({ inputRange: [0, 1], outputRange: [NABIZ.gozTaban, 1] })),
    };
  }, [oda, ustY, kalkis, olcek, salinim, nefes, opaklik, parilti]);

  if (!oda || !donusum) return null;
  return (
    // `key`: aksan ya da boy değişince iki katman yeniden kurulur (Android'de SVG içeriği değişip katman
    // eski rengi gösterdi — OdaAurasi'de ölçüldü). Animasyon değerleri bu bileşende, kurulum sıfırlamaz.
    <View key={`${aksan}-${oda.w}x${oda.h}-${ustY}`} testID="lfa-usta" pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View
        testID="lfa-usta-govde"
        style={[StyleSheet.absoluteFill, { opacity: opaklik, transform: donusum.govde }]}
      >
        <Govde oda={oda} aksan={aksan} ustY={ustY} />
      </Animated.View>
      <Animated.View
        testID="lfa-usta-goz"
        style={[StyleSheet.absoluteFill, { opacity: donusum.gozOpaklik, transform: donusum.goz }]}
      >
        <Goz oda={oda} aksan={aksan} ustY={ustY} />
      </Animated.View>
    </View>
  );
};

/** Memo: ebeveyn çizilse de usta yalnız faz, boy, aksan ya da ayar değişince çizilir. */
export const Usta = React.memo(UstaIc);
