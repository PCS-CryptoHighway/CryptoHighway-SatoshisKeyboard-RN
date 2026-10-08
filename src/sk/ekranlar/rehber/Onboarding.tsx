/**
 * İlk açılış turu — iOS `Onboarding` (A-23; SKYol `onboarding`: çekmece ONBOARDING).
 *
 * Beş sayfa: Hoş geldin (üç vaat + konum cümlesi) · LFA · Streak · Quantum
 * Reforge · Yemin (üç doktrin dünyası sıralı belirir; KİLİTLİ, grant yok).
 * Atla her zaman var (oyuncu tuzağa düşmez); son sayfada "Get Started".
 * Bitiş = geri (iOS `onFinished: pop`).
 *
 * Huni: sayfa başına `onboarding_page_view` (ix; geri kaydırma mükerrer satır
 * üretmez) · `onboarding_done` (how: skip|finish) → `huni.ts` (`/logs/error`).
 * Ses: iOS SFX (`step` · `login`) Android'de YOK (RN'de ses motoru kurulu değil,
 * ölçüldü) → yalnız haptik eşi çalınır.
 * Hareket: iOS `RDLMotion.honest` — "Hareketi azalt" açıksa tören animasyonsuz.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Text } from '../../harf/Metin';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HAREKET, useTema, yay, type Tema } from '../../tema';
import { his } from '../../kabuk/his';
import { ONBOARDING, type KimlikSeti, type OnboardingNoktasi } from './icerik';
import { buyuk, metin } from './dil';
import { metinA, renk } from './renk';
import { RehberIkon } from './ikon';
import { O, aralik, inter, mono } from './bilesenler';
import { huni } from './huni';

const LOGO = require('../../../assets/images/cryptohighway.png');
const SON = ONBOARDING.sayfaSayisi - 1;
/** iOS `.spring(response: 0.55, dampingFraction: 0.82)` — doktrin bandı. */
const BANT_YAYI = yay({ response: 0.55, dampingFraction: 0.82 });

const Nokta: React.FC<{ t: Tema; n: OnboardingNoktasi }> = ({ t, n }) => (
  <View style={[O.satir, O.bosluk12]}>
    <View style={stil.noktaIkonu}>
      <RehberIkon ad={n.ikon} boy={16} renk={renk(n.renk, t)} />
    </View>
    <Text style={[inter(14, 'medium'), O.esnek, { color: metinA(t, 0.85) }]}>{metin(n.metin)}</Text>
  </View>
);

/** Üst etiket — `.rdlYazi(.bolum)` (yerele duyarlı büyük harf). */
const Ust: React.FC<{ t: Tema; yazi: string; renkDizesi: string }> = ({ t, yazi, renkDizesi }) => (
  <Text style={[t.yazi.bolum, O.donusumYok, O.ortaYazi, { color: renkDizesi }]}>{buyuk(yazi)}</Text>
);

const HosgeldinSayfasi: React.FC<{ t: Tema }> = ({ t }) => {
  const h = ONBOARDING.hosgeldin;
  return (
    <View style={stil.sayfa}>
      <Image source={LOGO} style={stil.logo} resizeMode="contain" />
      <View style={[O.bosluk8, O.ortala]}>
        <Ust t={t} yazi={metin(h.ust)} renkDizesi={renk('brandCyan', t, 0.85)} />
        <Text style={[inter(32, 'bold'), { color: renk('brandCyan', t) }]}>{metin(h.ad)}</Text>
        <Text style={[inter(16, 'medium'), O.ortaYazi, { color: t.renk.metin }]}>{metin(h.slogan)}</Text>
      </View>
      {/* ÜÇ VAAT — %95 bu ekrandan atlıyordu; vaat herkesin gördüğü yerde. */}
      <View style={stil.vaatler}>
        {h.vaatler.map(v => (
          <Text key={v.a} style={[inter(14, 'medium'), O.ortaYazi, { color: metinA(t, 0.9) }]}>{metin(v)}</Text>
        ))}
      </View>
      <Text style={[inter(13, 'regular'), O.ortaYazi, stil.konum, { color: t.renk.soluk }]}>{metin(h.konum)}</Text>
    </View>
  );
};

const KavramSayfasi: React.FC<{ t: Tema; s: (typeof ONBOARDING.sayfalar)[number] }> = ({ t, s }) => (
  <View style={[stil.sayfa, stil.bosluk20]}>
    <RehberIkon ad={s.ikon} boy={80} renk={renk(s.gradyan[0], t)} gradyan={[renk(s.gradyan[0], t), renk(s.gradyan[1], t)]} />
    <View style={[O.bosluk8, O.ortala]}>
      <Ust t={t} yazi={metin(s.ust)} renkDizesi={renk(s.ustRenk, t, 0.85)} />
      <Text style={[inter(24, 'bold'), O.ortaYazi, { color: t.renk.metin }]}>{metin(s.baslik)}</Text>
      <Text style={[inter(14, 'medium'), O.ortaYazi, { color: renk(s.altRenk, t) }]}>{metin(s.alt)}</Text>
    </View>
    <View style={stil.noktalar}>
      {s.noktalar.map((n, i) => (
        <Nokta key={i} t={t} n={n} />
      ))}
    </View>
  </View>
);

/** Yemin — doktrin dünya bandı (kilitli, kazanılacak). */
const DoktrinBandi: React.FC<{ t: Tema; k: KimlikSeti; deger: Animated.Value }> = ({ t, k, deger }) => {
  const vurgu = renk(k.vurgu, t);
  return (
    <Animated.View
      testID={`onboarding-doktrin-${k.ad}`}
      style={[
        stil.bantGolgesi,
        { opacity: deger, shadowColor: vurgu, transform: [{ translateY: deger.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] },
      ]}
    >
      <LinearGradient
        colors={[renk(k.orta, t, 0.95), renk(k.alt, t, 0.75)]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[stil.bant, { borderColor: renk(k.vurgu, t, 0.28) }]}
      >
        <View style={stil.motif}>
          <Svg width={50} height={50} style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id={`r${k.ad}`} cx="25" cy="25" r="26" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={vurgu} stopOpacity={0.35} />
                <Stop offset="1" stopColor={vurgu} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="50" height="50" fill={`url(#r${k.ad})`} />
          </Svg>
          <RehberIkon ad={k.motif} boy={20} renk={vurgu} />
        </View>
        <View style={[O.esnek, O.bosluk2]}>
          <Text style={[mono(14, 900), aralik(2), { color: vurgu }]}>{k.unvan}</Text>
          <Text style={[inter(11, 'medium'), { color: metinA(t, 0.75) }]}>{k.doktrin}</Text>
        </View>
        {/* "EARN" yazısı yok: kilit glifi tek başına taşır, ekran okuyucuya açık etiket. */}
        <View
          accessible
          accessibilityLabel={metin(ONBOARDING.ant.kilitA11y)}
          style={[stil.kilit, { borderColor: renk(k.vurgu, t, 0.4) }]}
        >
          <RehberIkon ad="lock.fill" boy={8} renk={renk(k.vurgu, t, 0.75)} />
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const YeminSayfasi: React.FC<{ t: Tema; gorunur: boolean; azalt: boolean }> = ({ t, gorunur, azalt }) => {
  const baslik = useRef(new Animated.Value(0)).current;
  const not = useRef(new Animated.Value(0)).current;
  const bantlar = useRef(ONBOARDING.ant.setler.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (!gorunur) return;
    // iOS: açılışta işlemsiz sıfırla, 0,05 sn sonra tören.
    [baslik, not, ...bantlar].forEach(d => d.setValue(azalt ? 1 : 0));
    if (azalt) return;
    const zaman = setTimeout(() => {
      const gelis = (d: Animated.Value, gecikme: number) =>
        Animated.timing(d, { toValue: 1, duration: HAREKET.arrive, delay: gecikme, easing: Easing.out(Easing.cubic), useNativeDriver: true });
      Animated.parallel([
        gelis(baslik, 0),
        gelis(not, 600),
        ...bantlar.map((d, i) => Animated.spring(d, { toValue: 1, delay: i * 180 + 100, ...BANT_YAYI, useNativeDriver: true })),
      ]).start();
    }, 50);
    return () => clearTimeout(zaman);
  }, [gorunur, azalt, baslik, not, bantlar]);

  const a = ONBOARDING.ant;
  return (
    <View style={[stil.sayfa, stil.bosluk16]}>
      <Animated.View style={[stil.yeminBasligi, { opacity: baslik }]}>
        <Ust t={t} yazi={metin(a.ust)} renkDizesi={t.renk.soluk} />
        <Text style={[inter(24, 'bold'), O.ortaYazi, { color: t.renk.metin }]}>{metin(a.baslik)}</Text>
      </Animated.View>
      <View style={stil.bantlar}>
        {a.setler.map((k, i) => (
          <DoktrinBandi key={k.ad} t={t} k={k} deger={bantlar[i]} />
        ))}
      </View>
      <Animated.Text style={[inter(11, 'medium'), O.ortaYazi, stil.yeminNotu, { color: t.renk.soluk, opacity: not }]}>
        {metin(a.not)}
      </Animated.Text>
    </View>
  );
};

export const Onboarding: React.FC<{ bitti?: () => void }> = ({ bitti }) => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const kaydirma = useRef<ScrollView>(null);
  const [sayfa, setSayfa] = useState(0);
  const [azalt, setAzalt] = useState(false);
  const noktalar = useRef(Array.from({ length: ONBOARDING.sayfaSayisi }, (_, i) => new Animated.Value(i === 0 ? 1 : 0))).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(setAzalt)
      .catch(() => {});
  }, []);

  // Adım başına drop-off: tek ad + `ix`; dedupe sayfa başına ("en uzağa nereye kadar").
  useEffect(() => {
    huni('onboarding_page_view', { ix: `${sayfa}` }, `onboarding_page:${sayfa}`);
    noktalar.forEach((d, i) =>
      Animated.timing(d, { toValue: i === sayfa ? 1 : 0, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(),
    );
  }, [sayfa, noktalar]);

  const bitir = useCallback(() => (bitti ? bitti() : navigation.goBack()), [bitti, navigation]);

  const git = (hedef: number) => {
    setSayfa(hedef);
    kaydirma.current?.scrollTo({ x: hedef * width, animated: !azalt });
  };

  const kaydirmaBitti = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const hedef = Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1));
    if (hedef !== sayfa) setSayfa(Math.max(0, Math.min(SON, hedef)));
  };

  const atla = () => {
    huni('onboarding_done', { how: 'skip', ix: `${sayfa}` }, 'onboarding_done');
    bitir();
  };

  const cta = () => {
    if (sayfa < SON) {
      his('light'); // iOS: SFX step + hafif haptik
      git(sayfa + 1);
    } else {
      his('success'); // iOS: playEnhanced(.login, haptic: .successPop)
      huni('onboarding_done', { how: 'finish', ix: `${sayfa}` }, 'onboarding_done');
      bitir();
    }
  };

  return (
    <View testID="onboarding" style={[O.esnek, { backgroundColor: t.renk.zemin, paddingTop: insets.top }]}>
      {/* Atla — her zaman (son sayfa hariç); oyuncu tuzağa düşmez. */}
      <View style={stil.ustSerit}>
        {sayfa < SON ? (
          <Pressable testID="onboarding-atla" accessibilityRole="button" onPress={atla} style={stil.atla}>
            <Text style={[inter(14, 'medium'), { color: t.renk.soluk }]}>{metin(ONBOARDING.atla)}</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        ref={kaydirma}
        testID="onboarding-sayfalar"
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={kaydirmaBitti}
        style={O.esnek}
      >
        <View style={{ width }}>
          <HosgeldinSayfasi t={t} />
        </View>
        {ONBOARDING.sayfalar.map(s => (
          <View key={s.ikon} style={{ width }}>
            <KavramSayfasi t={t} s={s} />
          </View>
        ))}
        <View style={{ width }}>
          <YeminSayfasi t={t} gorunur={sayfa === SON} azalt={azalt} />
        </View>
      </ScrollView>
      <View style={stil.noktaSirasi}>
        {noktalar.map((d, i) => (
          <Animated.View
            key={i}
            testID={`onboarding-nokta-${i}`}
            style={[
              stil.sayfaNoktasi,
              {
                backgroundColor: d.interpolate({ inputRange: [0, 1], outputRange: [renk('colorTextDark', t, 0.25), renk('brandCyan', t)] }),
                transform: [{ scale: d.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) }],
              },
            ]}
          />
        ))}
      </View>
      {/* GradientButton — vurgu → mavi gradyan, mürekkep `rdlVurguUstu`. */}
      <Pressable
        testID="onboarding-cta"
        accessibilityRole="button"
        onPress={cta}
        style={({ pressed }) => [stil.ctaKutu, { paddingBottom: 40 + insets.bottom, opacity: pressed ? 0.85 : 1 }]}
      >
        <LinearGradient
          colors={[renk('brandCyan', t), renk('brandBlue', t)]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[stil.cta, { width: Math.min(350, width - 40) }]}
        >
          <Text style={[inter(16, 'bold'), { color: t.renk.vurguUstu }]}>{sayfa === SON ? metin(ONBOARDING.basla) : metin(ONBOARDING.ileri)}</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
};

const stil = StyleSheet.create({
  sayfa: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, paddingHorizontal: 20 },
  bosluk20: { gap: 20 },
  bosluk16: { gap: 16 },
  logo: { width: 220, height: 220 },
  vaatler: { gap: 4, paddingHorizontal: 24 },
  konum: { paddingHorizontal: 24 },
  noktalar: { gap: 12, alignSelf: 'stretch', paddingHorizontal: 24 },
  noktaIkonu: { width: 28, alignItems: 'center' },
  bantGolgesi: { shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  motif: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  yeminBasligi: { gap: 6, alignItems: 'center' },
  bantlar: { gap: 12, alignSelf: 'stretch', paddingHorizontal: 20, paddingTop: 6 },
  yeminNotu: { paddingHorizontal: 32, paddingTop: 4 },
  ustSerit: { height: 44, flexDirection: 'row', justifyContent: 'flex-end' },
  atla: { paddingRight: 20, paddingTop: 16 },
  noktaSirasi: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 20 },
  sayfaNoktasi: { width: 8, height: 8, borderRadius: 4 },
  ctaKutu: { alignSelf: 'center' },
  bant: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1 },
  kilit: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  cta: { height: 60, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
