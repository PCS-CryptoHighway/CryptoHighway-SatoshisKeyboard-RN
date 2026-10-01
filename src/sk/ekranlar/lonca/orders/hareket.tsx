/**
 * Order Hub hareketleri — iOS `RDLMotion.honest(…)` aynası (A-20).
 *
 * Hepsi TEK ATIŞ (repeatForever yok): bloom açılıp söner, metin yükselerek
 * belirir. "Hareketi azalt" açıksa iOS `honest` nil döner ve değer animasyonsuz
 * yerine oturur; burada da `AccessibilityInfo.isReduceMotionEnabled`.
 * Yalnız `opacity`/`transform` → native sürücü (120 Hz kapısı: JS iş parçacığına
 * kare başı iş düşmez).
 *
 * Yıldız alanı iOS `StarfieldBackdrop.Star(index:)`in 64-bit tohumuyla
 * (splitmix benzeri karıştırma) BİREBİR aynı konumları üretir — rastgele değil.
 */
import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTema } from '../../../tema';
import { SABIT_RENK } from '../kimlik';

/** 0 → 1, `gecikme` ms sonra `sure` ms; hareket azaltılmışsa doğrudan 1. */
export const useBelirme = (sure: number, gecikme = 0): Animated.Value => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let iptal = false;
    const oynat = (azalt: boolean) => {
      if (iptal) return;
      if (azalt) {
        v.setValue(1);
        return;
      }
      Animated.timing(v, {
        toValue: 1,
        duration: sure,
        delay: gecikme,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(oynat, () => oynat(true));
    return () => {
      iptal = true;
      v.stopAnimation();
    };
  }, [v, sure, gecikme]);
  return v;
};

/** Belir + yüksel (iOS `.opacity(reveal ? 1 : 0).offset(y: reveal ? 0 : dy)`). */
export const Belir: React.FC<{ v: Animated.Value; dy?: number; children: React.ReactNode; style?: object }> = ({
  v,
  dy = 10,
  children,
  style,
}) => (
  <Animated.View
    style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }] }]}
  >
    {children}
  </Animated.View>
);

let bloomSayaci = 0;

/**
 * Tek atış bloom: radyal leke `0.4+b` ölçekle büyür, `(1-b)·tepe` opaklıkla söner.
 * `renkler` iç → dış durakları (iOS `RadialGradient(colors:)`).
 */
export const Bloom: React.FC<{
  v: Animated.Value;
  cap: number;
  renkler: { renk: string; opaklik: number }[];
  baslangicOlcek?: number;
  tepe?: number;
  dy?: number;
}> = ({ v, cap, renkler, baslangicOlcek = 0.4, tepe = 1, dy = 0 }) => {
  const ref = useRef<string | null>(null);
  ref.current ??= `bloom${++bloomSayaci}`;
  const kimlik = ref.current;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bloom,
        {
          width: cap,
          height: cap,
          marginLeft: -cap / 2,
          marginTop: -cap / 2 + dy,
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [tepe, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [baslangicOlcek, baslangicOlcek + 1] }) }],
        },
      ]}
    >
      <Svg width={cap} height={cap}>
        <Defs>
          <RadialGradient id={kimlik} cx="50%" cy="50%" r="50%">
            {renkler.map((r, i) => (
              <Stop key={i} offset={`${(i / Math.max(1, renkler.length - 1)) * 100}%`} stopColor={r.renk} stopOpacity={r.opaklik} />
            ))}
          </RadialGradient>
        </Defs>
        <Circle cx={cap / 2} cy={cap / 2} r={cap / 2} fill={`url(#${kimlik})`} />
      </Svg>
    </Animated.View>
  );
};

/** Durağan radyal leke (merkezde `opaklik`, kenarda 0) — içeriğin arkasında, dokunmayı almaz. */
export const RadyalLeke: React.FC<{ cap: number; renk: string; opaklik: number }> = ({ cap, renk, opaklik }) => {
  const ref = useRef<string | null>(null);
  ref.current ??= `leke${++bloomSayaci}`;
  return (
    <View pointerEvents="none" style={[styles.bloom, { width: cap, height: cap, marginLeft: -cap / 2, marginTop: -cap / 2 }]}>
      <Svg width={cap} height={cap}>
        <Defs>
          <RadialGradient id={ref.current} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={renk} stopOpacity={opaklik} />
            <Stop offset="1" stopColor={renk} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={cap / 2} cy={cap / 2} r={cap / 2} fill={`url(#${ref.current})`} />
      </Svg>
    </View>
  );
};

// ── Yıldız alanı ─────────────────────────────────────────────────────────

/* eslint-disable no-bitwise -- iOS `StarfieldBackdrop` karıştırması: bit işlemleri formülün KENDİSİ
   (64-bit taşmalı çarpım + XOR + kaydırma); aritmetikle yeniden yazmak ikinci bir formül olurdu. */
const u64 = (n: bigint) => BigInt.asUintN(64, n);

/** iOS `Star.init(index:).rand01(salt)` — aynı sabitler, aynı kaydırmalar. */
export const yildizRastgele = (index: number, salt: number): number => {
  let h = u64(BigInt.asUintN(64, BigInt(index)) * 0x9e3779b97f4a7c15n);
  h = h ^ u64(BigInt.asUintN(64, BigInt(salt)) * 0xbf58476d1ce4e5b9n);
  h = u64((h ^ (h >> 31n)) * 0x94d049bb133111ebn);
  return Number((h >> 33n) & 0x7fffffffn) / 0x7fffffff;
};
/* eslint-enable no-bitwise */

export type Yildiz = { x: number; y: number; boy: number; opaklik: number };
export const yildizlar = (adet: number): Yildiz[] =>
  Array.from({ length: adet }, (_, i) => ({
    x: yildizRastgele(i, 1),
    y: yildizRastgele(i, 2),
    boy: 0.6 + 1.8 * yildizRastgele(i, 3),
    opaklik: 0.4 + 0.5 * yildizRastgele(i, 4),
  }));

const HERO_YILDIZLARI = yildizlar(50);

/**
 * iOS `StarfieldBackdrop(starCount: 50, height: 176, accent:)` — giyilen
 * kimlik yok (Android'de o yerel ayar yok): Pro'da `zeminBosluk → deepNavy →
 * zeminBosluk`, öteki temalarda `derinlik → zemin → derinlik`; aksan parıltısı
 * %18; yıldızlar tema `metin`i.
 */
export const YildizAlani: React.FC<{ yukseklik: number; aksan: string; genislik: number }> = ({ yukseklik, aksan, genislik }) => {
  const t = useTema();
  const pro = t.ad === 'pro';
  const ust = pro ? SABIT_RENK.zeminBosluk : t.renk.derinlik;
  const orta = pro ? SABIT_RENK.deepNavy : t.renk.zemin;
  const yaricap = Math.max(genislik, yukseklik) * 0.55;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height: yukseklik }]}>
      <Svg width={genislik} height={yukseklik}>
        <Defs>
          <LinearGradient id="yzZemin" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={ust} />
            <Stop offset="0.5" stopColor={orta} />
            <Stop offset="1" stopColor={ust} />
          </LinearGradient>
          <RadialGradient id="yzParilti" cx={genislik / 2} cy={yukseklik / 2} r={yaricap} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={aksan} stopOpacity={0.18} />
            <Stop offset="1" stopColor={aksan} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="yzAlt" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={ust} stopOpacity={0} />
            <Stop offset="1" stopColor={ust} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={genislik} height={yukseklik} fill="url(#yzZemin)" />
        <Rect x={0} y={0} width={genislik} height={yukseklik} fill="url(#yzParilti)" />
        {HERO_YILDIZLARI.map((y, i) => (
          <Circle key={i} cx={y.x * genislik} cy={y.y * yukseklik} r={y.boy / 2} fill={t.renk.metin} fillOpacity={y.opaklik} />
        ))}
        <Rect x={0} y={yukseklik - 60} width={genislik} height={60} fill="url(#yzAlt)" />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  bloom: { position: 'absolute', left: '50%', top: '50%' },
});
