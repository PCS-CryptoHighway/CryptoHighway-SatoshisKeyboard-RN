/**
 * Odanın aurası — «sayı bir ışık kaynağı» (X114-D4-4; iOS `LFAPlayView.focusChamberAura` L1894–1958).
 *
 * Sayının arkasında, 500 × 500 kendi kutusunda (iOS OVERSIZED çerçeve; en geniş yarıçap 240), kök
 * katmanda sayı yerinin ortasına konumlu (`yerlesim.komboUstY` + 43):
 *   L1 etek     — yalnız ortam açıkken: aksan 0,06 + nefes·0,55 → 0,02 → saydam, r 240.
 *   L2 gövde    — aksan 0,10 + nefes + vuruş·0,30 → 0,04 + vuruş·0,10 → saydam, r 160 + vuruş·28.
 *   L3 çekirdek — beyaz 0,10 + vuruş·0,42 → aksan 0,14 + vuruş·0,30 → saydam, r 80 + vuruş·22.
 *   L4 şok      — yalnız kademe YUKARI geçişte (dokunuş başına değil), Reduce Motion'da yok:
 *                 180 pt halka, 2 pt aksan çizgi, ölçek 0,6 → 1,5, opaklık 0,5 → 0, 0,55 sn easeOut.
 * Aksan fazdan (iOS `chamberAccent`): Omegatsu penceresi menekşe · ULTI kehribar · değilse vurgu.
 *
 * A-5 «katman»: her degrade BİR KEZ çizilir (yalnız aksan değişince; ek donanım dokusu yok, bkz.
 * `usta/Usta.tsx` ölçümü); nefes (iOS `glowBreath`
 * 0,10 ↔ 0,22, 2,6 sn) ve vuruş (iOS `chamberFlash`) yalnız katman opaklığı ve ölçeğidir, yerel
 * sürücüde. Doğrusal terimler ayrı katmanlara bölünür (taban + nefes payı + vuruş payı); sonuç iOS
 * formülüyle aynı tepe değerlerine oturur. Bilinen farklar: iOS L2/L3 `plusLighter` (toplamalı)
 * karışır, RN'de olağan bindirme (koyu zeminde düşük alfada fark küçük; Reader görsel kabulü);
 * L1'in ara durağı nefesle 0,013–0,02 arası oynar (iOS sabit 0,02).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useLFAStore, selectCombo } from '../../../../store/LFA/LFAStore';
import { useTema } from '../../../tema';
import { komboBasamagi } from '../../../ekranlar/rehber/icerik';
import { HAREKET_IOS } from '../../../tema/tokens';
import { DURUST_SURE, useHareketKapisi, type HareketKapisi } from '../hareket';
import { useOyunYerlesimi } from '../yerlesim';
import { RAKAM_YERI } from '../KomboBlogu';

export const AURA_KUTU = 500;
export const ETEK_R = 240;
export const GOVDE_R = 160;
export const CEKIRDEK_R = 80;
export const GOVDE_VURUS_R = 28;
export const CEKIRDEK_VURUS_R = 22;
export const SOK_CAP = 180;
/** iOS `glowBreath`: dinlenme 0,10, tepe 0,22, yarım tur 2,6 sn easeInOut. */
export const NEFES = { taban: 0.1, tepe: 0.22, yarimSn: 2.6 } as const;
/** iOS `chamberFlash`: 0,16 sn easeOut 1'e, 0,12 sn sonra `arrive` (0,45 sn easeOut) 0'a. */
export const VURUS = { girisSn: 0.16, bekleSn: 0.12, kesilen: 0.907 } as const;
/** iOS `tierRing`: 0,55 sn easeOut. */
export const SOK_SN = 0.55;

type Faz = 'sakin' | 'ulti' | 'omeg';
const selectAksanFazi = (s: { canOmegatsu: boolean; canUltimate: boolean }): Faz =>
  s.canOmegatsu ? 'omeg' : s.canUltimate ? 'ulti' : 'sakin';

// ── Tetikler (ekran yoksa iş yok; React durumu yazılmaz — sıcak yol) ─────────────────────────

let aktif: { vurus: () => void } | null = null;
/** Dokunma yüzeyi ve TAP hapı her dokunuşta çağırır (iOS `triggerPump` → `chamberFlash`). */
export const odaDokunus = () => aktif?.vurus();

// ── Katmanlar ──────────────────────────────────────────────────────────────────────────────

const Radyal: React.FC<{ id: string; r: number; duraklar: [string, number][] }> = ({ id, r, duraklar }) => {
  const c = AURA_KUTU / 2;
  return (
    <Svg width={AURA_KUTU} height={AURA_KUTU} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={id} cx={c} cy={c} r={r} gradientUnits="userSpaceOnUse">
          {duraklar.map(([renk, alfa], i) => (
            <Stop key={i} offset={i / (duraklar.length - 1)} stopColor={renk} stopOpacity={alfa} />
          ))}
        </RadialGradient>
      </Defs>
      <Rect x={c - r} y={c - r} width={r * 2} height={r * 2} fill={`url(#${id})`} />
    </Svg>
  );
};

const Katman: React.FC<{ testID: string; opacity?: Animated.AnimatedInterpolation<number> | Animated.Value | number; olcek?: Animated.AnimatedInterpolation<number>; children: React.ReactNode }> = ({
  testID, opacity = 1, olcek, children,
}) => (
  <Animated.View
    testID={testID}
    style={[StyleSheet.absoluteFill, { opacity, transform: olcek ? [{ scale: olcek }] : [] }]}
  >
    {children}
  </Animated.View>
);

/**
 * iOS `chamberFlash`: 0,16 sn easeOut ile 1'e giderken 0,12 sn'de dönüş başlar (`honest(arrive)`).
 * Zamanlayıcısız tek yerel dizi: giriş 0,12 sn'de iOS eğrisinin o anki değerine (easeOut(0,75)) varır,
 * ardından dönüş. JS iş parçacığında vuruş başına iş yalnız başlatma çağrısı.
 */
const vurusAnimasyonu = (v: Animated.Value, k: HareketKapisi) => {
  const donus = !k.hareket
    ? Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true })
    : k.az
      ? Animated.timing(v, { toValue: 0, duration: DURUST_SURE * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      : Animated.timing(v, { toValue: 0, duration: HAREKET_IOS.sure.arrive * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true });
  Animated.sequence([
    Animated.timing(v, { toValue: VURUS.kesilen, duration: VURUS.bekleSn * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    donus,
  ]).start();
};

const OdaAurasiIc: React.FC = () => {
  const r = useTema().renk;
  const faz = useLFAStore(selectAksanFazi);
  const aksan = faz === 'omeg' ? r.menekse : faz === 'ulti' ? r.amber : r.vurgu;
  const { az, hareket, ortam } = useHareketKapisi();
  const oda = useOyunYerlesimi(st => st.oda);
  const komboUstY = useOyunYerlesimi(st => st.komboUstY);

  const nefes = useRef(new Animated.Value(0)).current; // 0 = taban (0,10), 1 = tepe (0,22)
  const vurus = useRef(new Animated.Value(0)).current;
  const sok = useRef(new Animated.Value(0)).current;
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };

  useEffect(() => {
    if (!ortam) {
      nefes.setValue(0);
      return;
    }
    const d = Animated.loop(
      Animated.sequence([
        Animated.timing(nefes, { toValue: 1, duration: NEFES.yarimSn * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(nefes, { toValue: 0, duration: NEFES.yarimSn * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    d.start();
    return () => {
      d.stop();
      nefes.setValue(0);
    };
  }, [ortam, nefes]);

  useEffect(() => {
    const ben = { vurus: () => vurusAnimasyonu(vurus, kapi.current) };
    aktif = ben;
    // Kademe YUKARI geçişi → tek atış şok halkası (iOS `tierRing`; dokunuş frekansında değil).
    const birak = useLFAStore.subscribe((s, once) => {
      const yeni = komboBasamagi(selectCombo(s));
      const eski = komboBasamagi(selectCombo(once));
      if (yeni > eski && !kapi.current.az && kapi.current.hareket) {
        sok.stopAnimation();
        sok.setValue(0);
        Animated.timing(sok, { toValue: 1, duration: SOK_SN * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }).start(
          () => sok.setValue(0),
        );
      }
    });
    return () => {
      birak();
      vurus.stopAnimation();
      sok.stopAnimation();
      if (aktif === ben) aktif = null;
    };
  }, [vurus, sok]);

  const b = (alfa: number) => nefes.interpolate({ inputRange: [0, 1], outputRange: [alfa * NEFES.taban, alfa * NEFES.tepe] });
  // L1 tepe değeri 0,06 + 0,55 · 0,22; katman opaklığı formülü tepe değerine oranlar.
  const etekTepe = 0.06 + 0.55 * NEFES.tepe;
  const etekOpaklik = nefes.interpolate({
    inputRange: [0, 1],
    outputRange: [(0.06 + 0.55 * NEFES.taban) / etekTepe, 1],
  });

  if (!oda || komboUstY === null) return null;
  // Merkez: sayı yerinin ortası (kök koordinatı). iOS'ta aura oyun alanının arka planıdır; RN'de kök
  // katmanda, ustanın üstünde, dokunma yüzeyinin altında durur — sayı kutusunun İÇİNDE değil: orada
  // her nefes karesi 80 pt sayının kutusunu yeniden kaydettiriyordu (emülatör boşta: yavaş UI 47,
  // p90 48 ms; usta tek başına 1 / 26 ms).
  const merkezY = komboUstY + RAKAM_YERI / 2;
  return (
    <View
      testID="lfa-oda-aura"
      pointerEvents="none"
      style={[styles.kap, { left: oda.w / 2 - AURA_KUTU / 2, top: merkezY - AURA_KUTU / 2 }]}
    >
      {/* `key`: emülatörde ULTI'de aura yeşil kaldı (katman içindeki SVG değişince eski görüntü durdu).
          Aksan değişince katmanlar yeniden kurulur — yalnız faz değişiminde, dokunuşta değil. */}
      <View key={aksan} testID="lfa-oda-katmanlar" style={styles.kutu}>
        {ortam ? (
          <Katman testID="lfa-oda-etek" opacity={etekOpaklik}>
            <Radyal id="oda-l1" r={ETEK_R} duraklar={[[aksan, etekTepe], [aksan, 0.02], [aksan, 0]]} />
          </Katman>
        ) : null}
        {/* L2 taban (0,10 / 0,04) + nefes payı (nefes / 0) */}
        <Katman testID="lfa-oda-govde">
          <Radyal id="oda-l2" r={GOVDE_R} duraklar={[[aksan, 0.1], [aksan, 0.04], [aksan, 0]]} />
        </Katman>
        {ortam ? (
          <Katman testID="lfa-oda-govde-nefes" opacity={b(1 / NEFES.tepe)}>
            <Radyal id="oda-l2n" r={GOVDE_R} duraklar={[[aksan, NEFES.tepe], [aksan, 0], [aksan, 0]]} />
          </Katman>
        ) : null}
        {/* L3 taban — dokunuşun cevabı her zaman çizilir (iOS V23(a)) */}
        <Katman testID="lfa-oda-cekirdek">
          <Radyal id="oda-l3" r={CEKIRDEK_R} duraklar={[['#FFFFFF', 0.1], [aksan, 0.14], [aksan, 0]]} />
        </Katman>
        {/* Vuruş payı: L2 (+0,30 / +0,10, r +28) ve L3 (+0,42 beyaz / +0,30, r +22) */}
        <Katman
          testID="lfa-oda-vurus"
          opacity={vurus}
          olcek={vurus.interpolate({ inputRange: [0, 1], outputRange: [GOVDE_R / (GOVDE_R + GOVDE_VURUS_R), 1] })}
        >
          <Radyal id="oda-l2v" r={GOVDE_R + GOVDE_VURUS_R} duraklar={[[aksan, 0.3], [aksan, 0.1], [aksan, 0]]} />
          <Radyal id="oda-l3v" r={CEKIRDEK_R + CEKIRDEK_VURUS_R} duraklar={[['#FFFFFF', 0.42], [aksan, 0.3], [aksan, 0]]} />
        </Katman>
        <Katman
          testID="lfa-oda-sok"
          opacity={sok.interpolate({ inputRange: [0, 0.001, 1], outputRange: [0, 0.5, 0] })}
          olcek={sok.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.5] })}
        >
          <Svg width={AURA_KUTU} height={AURA_KUTU}>
            <Circle cx={AURA_KUTU / 2} cy={AURA_KUTU / 2} r={SOK_CAP / 2} stroke={aksan} strokeWidth={2} fill="none" />
          </Svg>
        </Katman>
      </View>
    </View>
  );
};

/** Memo: ebeveyni çizilse de aura yalnız aksan, ayar ya da yerleşim değişince çizilir. */
export const OdaAurasi = React.memo(OdaAurasiIc);

const styles = StyleSheet.create({
  kap: { position: 'absolute', width: AURA_KUTU, height: AURA_KUTU },
  kutu: { width: AURA_KUTU, height: AURA_KUTU },
});
