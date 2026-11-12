/**
 * VIP (A-19 · `SKYol.vip`) — iOS `View/Main/VIP/VIPStatusView.swift`
 * (`origin/sk`, 684 satır) portu.
 *
 * Taht = anıt: kademe taşa oyulur (kalıcı), perkler aktifken taht YANAR,
 * sönükken soğuk-ama-senin. Merdiven (5/5) sunucunun `tiers`inden — eşik
 * literali yok; kilitli basamak soluk; basamak ne verdiğini söyler (ödeneksiz
 * basamak susar). VIP = kozmetik + konfor, ASLA pay-to-win (guardrail metni).
 *
 * iOS'tan bilinçli farklar (DURUM'da): kuşanılan doktrin RN'de yok →
 * "THRONE OF THE …", Reign Ledger ve Court Standing iOS'un "doktrin yoksa
 * çizilmez" dalında. `TierFrameView` → motif kademeli halka (`Cerceve`).
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, Easing, Image, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import { useProfile } from '../../../hook/profile/profile.hook';
import { yolYurut } from '../../kabuk/yol';
import { sT, sezonDili } from './dil';
import { kesin, kisaSayi, ZERO_LAW } from './bicim';
import { useVipDeposu } from './depo';
import { basamakDurumu, cerceveKademesi, merdivenOrani, merdivenVar, odenekVar, type CerceveKademesi } from './vip';
import type { VipDurumu, VipKademesi } from './tipler';
import {
  GradyanDugme,
  IlerlemeCubugu,
  MuhurluDurum,
  SezonIkon,
  SezonSayfasi,
  SezonYazi,
  YildizAlani,
  Yukleniyor,
  saydam,
  sunucuRengi,
  useSezonRenkleri,
  type SezonRenkleri,
} from './parcalar';

/** Motif kademesi → halka kalınlığı + iç halka + parıltı (iOS `TierFrameView` kademeleri). */
const SAYDAM = 'transparent';

const HALKA: Record<CerceveKademesi, { kalinlik: number; ic: boolean; parilti: number }> = {
  standard: { kalinlik: 1.5, ic: false, parilti: 0 },
  paragon: { kalinlik: 2.5, ic: true, parilti: 0.25 },
  ancient: { kalinlik: 3, ic: true, parilti: 0.4 },
  primalAncient: { kalinlik: 3.5, ic: true, parilti: 0.6 },
};

const Cerceve: React.FC<{ kademe: CerceveKademesi; renk: string; cap: number; children: React.ReactNode; testID?: string }> = ({
  kademe,
  renk,
  cap,
  children,
  testID,
}) => {
  const h = HALKA[kademe];
  const golge = h.parilti ? 10 : 0;
  const yukselti = h.parilti ? 4 : 0;
  const ic = { borderRadius: cap / 2, borderColor: saydam(renk, 0.35) };
  return (
    <View
      testID={testID}
      style={[
        s.cerceve,
        {
          width: cap,
          height: cap,
          borderRadius: cap / 2,
          borderWidth: h.kalinlik,
          borderColor: renk,
          shadowColor: renk,
          shadowOpacity: h.parilti,
          shadowRadius: golge,
          elevation: yukselti,
        },
      ]}
    >
      {h.ic ? <View style={[StyleSheet.absoluteFill, s.icHalka, ic]} /> : null}
      <View style={[s.cerceveIc, { width: cap - 10, height: cap - 10, borderRadius: (cap - 10) / 2 }]}>{children}</View>
    </View>
  );
};

/** Taht kaidesi — üstü dar, altı geniş, köşeleri yumuşak taş trapez (iOS `ThronePlinth`). */
const Kaide: React.FC<{ vurgu: string; yanik: boolean; r: SezonRenkleri }> = ({ vurgu, yanik, r }) => (
  <Svg width={150} height={48} viewBox="0 0 150 48" style={s.kaide}>
    <Path
      d="M24 7.7Q24 0 31.7 0H118.3Q126 0 126 7.7L150 40.3Q150 48 142.3 48H7.7Q0 48 0 40.3Z"
      fill={saydam(vurgu, 0.16)}
      stroke={saydam(vurgu, yanik ? 0.5 : 0.22)}
      strokeWidth={1}
    />
    <Path d="M0 40.3Q0 48 7.7 48H142.3Q150 48 150 40.3L150 44H0Z" fill={saydam(r.derinlik, 0.92)} />
  </Svg>
);

const Taht: React.FC<{ d: VipDurumu; vurgu: string; r: SezonRenkleri; kivilcim: Animated.Value }> = ({ d, vurgu, r, kivilcim }) => {
  const yanik = d.activePerksEnabled ?? false;
  const giris = useRef(new Animated.Value(0)).current;
  const profil = useProfile().data as { avatarUrl?: string | null } | null | undefined;
  useEffect(() => {
    Animated.spring(giris, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
  }, [giris]);
  const olcek = giris.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1] });
  return (
    <View style={s.taht} testID="vip-taht">
      <YildizAlani adet={48} yukseklik={210} vurgu={vurgu} />
      <Animated.View
        pointerEvents="none"
        style={[
          s.hale,
          {
            backgroundColor: vurgu,
            opacity: Animated.add(new Animated.Value(yanik ? 0.18 : 0.04), Animated.multiply(kivilcim, 0.35)),
            transform: [{ scale: Animated.add(olcek, Animated.multiply(kivilcim, 0.16)) }],
          },
        ]}
      />
      <Animated.View style={{ transform: [{ scale: giris.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>
        <SezonIkon ad="crown.fill" boy={20} renk={yanik ? vurgu : saydam(vurgu, 0.32)} />
      </Animated.View>
      <View style={s.kaideAlani}>
        <Kaide vurgu={vurgu} yanik={yanik} r={r} />
        <Animated.View style={{ transform: [{ scale: olcek }] }}>
          <Cerceve kademe={cerceveKademesi(d.frameMotif)} renk={vurgu} cap={96} testID="vip-cerceve">
            {profil?.avatarUrl ? (
              <Image source={{ uri: profil.avatarUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: r.girdi }]} />
            )}
          </Cerceve>
        </Animated.View>
      </View>
      <SezonYazi rol="satir" renk={vurgu} style={s.ust8}>
        {sT('vip.card.membership', 'VIP MEMBERSHIP')}
      </SezonYazi>
      {/* Taşa oyulmuş ad — alt-ofset kazıma katmanı (X127-5: iOS `VIPStatusView` `rdlKazima(0.55)`) + üst ana katman. */}
      <View>
        <SezonYazi renk={r.kazima(0.55)} boy={20} agirlik="700" style={s.oyma}>
          {d.tierName ?? 'Standard'}
        </SezonYazi>
        <SezonYazi renk={r.metin} boy={20} agirlik="700" testID="vip-kademe-adi">
          {d.tierName ?? 'Standard'}
        </SezonYazi>
      </View>
    </View>
  );
};

const OmurKarti: React.FC<{ d: VipDurumu; vurgu: string; r: SezonRenkleri }> = ({ d, vurgu, r }) => {
  const omur = d.lifetimePoints ?? 0;
  const ad = sT('a11y.noun.lifetimeVipPoints', 'lifetime VIP points');
  return (
    <View style={[s.kartYatay, { backgroundColor: saydam(vurgu, 0.1), borderColor: saydam(vurgu, 0.35) }]} testID="vip-omur">
      <View>
        <SezonYazi rol="satir" renk={r.solukIkincil}>
          {sT('vip.card.carvedLifetime', 'CARVED · LIFETIME')}
        </SezonYazi>
        <SezonYazi
          renk={vurgu}
          boy={omur > 0 ? 22 : 14}
          agirlik="900"
          mono
          tekSatir
          testID="vip-omur-puan"
          accessibilityLabel={omur > 0 ? sT('a11y.count.has', '%1$d %2$@', omur, ad) : sT('a11y.count.zero', 'No %@ yet, not started', ad)}
        >
          {omur > 0 ? kisaSayi(omur, sezonDili()) : ZERO_LAW.henuz}
        </SezonYazi>
      </View>
      <SezonIkon ad="crown.fill" boy={20} renk={saydam(vurgu, 0.8)} />
    </View>
  );
};

const Basamak: React.FC<{ t: VipKademesi; simdiki: number; vurgu: string; r: SezonRenkleri }> = ({ t, simdiki, vurgu, r }) => {
  const durum = basamakDurumu(t, simdiki);
  const yanik = durum !== 'kilitli';
  const burada = durum === 'burada';
  const basamakRengi = sunucuRengi(t.color) ?? r.menekse;
  const gorunum = {
    opacity: yanik ? 1 : 0.5,
    backgroundColor: burada ? saydam(vurgu, 0.12) : SAYDAM,
    borderColor: burada ? saydam(vurgu, 0.45) : SAYDAM,
  };
  return (
    <View
      testID={`vip-basamak-${t.tier}`}
      accessible
      style={[
        s.basamak,
        gorunum,
      ]}
    >
      <Cerceve kademe={cerceveKademesi(t.frameMotif)} renk={yanik ? basamakRengi : r.solukIkincil} cap={30}>
        <SezonIkon ad="crown.fill" boy={12} renk={yanik ? basamakRengi : r.solukIkincil} />
      </Cerceve>
      <View style={s.esnek}>
        <SezonYazi rol="bolum" renk={burada ? vurgu : yanik ? r.metin : r.solukIkincil}>
          {t.name}
        </SezonYazi>
        <SezonYazi renk={r.solukIkincil} boy={9} mono>
          {t.minPoints > 0 ? sT('vip.ladder.threshold', '%@ pts', kisaSayi(t.minPoints, sezonDili())) : sT('vip.ladder.entry', 'STARTING RUNG')}
        </SezonYazi>
        {odenekVar(t.monthlyStipendGold) ? (
          // Basamak ne verdiğini söyler; renk basamağın KENDİ rengi (altın "kazanıldı" der, ödenek satın alınır).
          <SezonYazi renk={yanik ? saydam(basamakRengi, 0.85) : saydam(r.solukIkincil, 0.8)} boy={10} mono tekSatir testID={`vip-basamak-${t.tier}-odenek`}>
            {sT('vip.perk.stipend', 'Monthly stipend: +%@ Gold', kesin(t.monthlyStipendGold, sezonDili()))}
          </SezonYazi>
        ) : null}
      </View>
      {durum === 'kazanildi' ? (
        <SezonIkon ad="checkmark.circle.fill" boy={13} renk={r.kazanc} />
      ) : burada ? (
        <SezonYazi rol="satir" renk={vurgu}>
          {sT('vip.ladder.here', 'YOU ARE HERE')}
        </SezonYazi>
      ) : (
        <SezonIkon ad="lock.fill" boy={11} renk={r.solukIkincil} />
      )}
    </View>
  );
};

const Merdiven: React.FC<{ d: VipDurumu; vurgu: string; r: SezonRenkleri }> = ({ d, vurgu, r }) => {
  if (!merdivenVar(d)) return null;
  return (
    <View style={[s.kart, { backgroundColor: r.kart, borderColor: saydam(vurgu, 0.25) }]} testID="vip-merdiven">
      <SezonYazi rol="bolum" renk={r.solukIkincil}>
        {sT('vip.ladder.title', 'VIP LADDER')}
      </SezonYazi>
      {d.tiers!.map(t => (
        <Basamak key={t.tier} t={t} simdiki={d.tier ?? 0} vurgu={vurgu} r={r} />
      ))}
      <SezonYazi renk={r.solukIkincil} boy={10}>
        {sT('vip.howPoints', '')}
      </SezonYazi>
    </View>
  );
};

const PerkKarti: React.FC<{ d: VipDurumu; vurgu: string; r: SezonRenkleri; navigation: NavigationProp<any> }> = ({ d, vurgu, r, navigation }) => {
  const aktif = d.activePerksEnabled ?? false;
  const satirSaydamligi = { opacity: aktif ? 1 : 0.6 };
  const kartGorunumu = {
    backgroundColor: r.kart,
    borderColor: saydam(vurgu, aktif ? 0.55 : 0.25),
    borderWidth: aktif ? 1.4 : 1,
    shadowColor: vurgu,
    shadowOpacity: aktif ? 0.3 : 0,
  };
  const satir = (ikon: string, metin: string, testID: string) => (
    <View style={[s.perkSatiri, satirSaydamligi]} testID={testID}>
      <SezonIkon ad={ikon} boy={11} renk={aktif ? vurgu : r.solukIkincil} />
      <SezonYazi renk={aktif ? r.metin : r.solukIkincil} boy={11} style={s.esnek}>
        {metin}
      </SezonYazi>
    </View>
  );
  return (
    <View
      testID="vip-perkler"
      style={[s.kart, s.perkGolgesi, kartGorunumu]}
    >
      <View style={s.satir6}>
        <SezonIkon ad={aktif ? 'checkmark.seal.fill' : 'lock.fill'} boy={11} renk={aktif ? r.kazanc : r.solukIkincil} />
        <SezonYazi rol="bolum" renk={aktif ? r.kazanc : r.solukIkincil}>
          {aktif ? sT('vip.perksActive', 'PERKS ACTIVE') : sT('vip.perksInactive', 'PERKS INACTIVE')}
        </SezonYazi>
      </View>
      {odenekVar(d.monthlyStipendGold)
        ? satir('gift.fill', sT('vip.perk.stipend', 'Monthly stipend: +%@ Gold', kesin(d.monthlyStipendGold, sezonDili())), 'vip-perk-odenek')
        : null}
      {satir('seal.fill', sT('vip.perk.frame', ''), 'vip-perk-cerceve')}
      {!aktif ? (
        <View style={s.ust4}>
          <GradyanDugme
            testID="vip-uyelik"
            baslik={sT('vip.activateCta', 'Activate with Membership')}
            renkler={[vurgu, saydam(vurgu, 0.6)]}
            murekkep={r.inkOnGold}
            onPress={() => yolYurut('purchaseSubscriptions', navigation)}
          />
          <SezonYazi renk={r.solukIkincil} boy={10} ortala style={s.ust4}>
            {sT('vip.permanentNote', '')}
          </SezonYazi>
        </View>
      ) : null}
    </View>
  );
};

const Icerik: React.FC<{ d: VipDurumu; r: SezonRenkleri; navigation: NavigationProp<any> }> = ({ d, r, navigation }) => {
  const vurgu = sunucuRengi(d.color) ?? r.menekse;
  // Perkler off→on: taht ISINIR — tek-atış, sessiz (iOS igniteFlash).
  const kivilcim = useRef(new Animated.Value(0)).current;
  const onceki = useRef(d.activePerksEnabled);
  useEffect(() => {
    if ((onceki.current ?? false) === false && d.activePerksEnabled === true) {
      kivilcim.setValue(1);
      Animated.timing(kivilcim, { toValue: 0, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    }
    onceki.current = d.activePerksEnabled;
  }, [d.activePerksEnabled, kivilcim]);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.govde} testID="vip-icerik">
      <Taht d={d} vurgu={vurgu} r={r} kivilcim={kivilcim} />
      <OmurKarti d={d} vurgu={vurgu} r={r} />
      <Merdiven d={d} vurgu={vurgu} r={r} />
      {d.nextTier ? (
        <View style={s.yatay16} testID="vip-sonraki">
          <View style={s.satirArasi}>
            <SezonYazi renk={vurgu} boy={9} agirlik="900" mono>
              {sT('vip.next', 'NEXT: %@', d.nextTier.name.toUpperCase())}
            </SezonYazi>
            <SezonYazi renk={r.solukIkincil} boy={9} agirlik="700" mono>
              {d.nextTier.pointsNeeded > 0
                ? sT('vip.ptsToGo', '%@ pts to go', kisaSayi(d.nextTier.pointsNeeded, sezonDili()))
                : sT('vip.tierReady', 'TIER READY')}
            </SezonYazi>
          </View>
          <IlerlemeCubugu oran={merdivenOrani(d)} dolgu={vurgu} zemin={r.girdi} yukseklik={5} testID="vip-sonraki-cubuk" />
        </View>
      ) : (
        <View style={[s.zirve, { backgroundColor: saydam(vurgu, 0.1), borderColor: saydam(vurgu, 0.3) }]} testID="vip-zirve">
          <SezonYazi rol="bolum" renk={vurgu}>
            {sT('vip.card.maxTier', 'MAX TIER REACHED')}
          </SezonYazi>
        </View>
      )}
      <PerkKarti d={d} vurgu={vurgu} r={r} navigation={navigation} />
      <SezonYazi renk={saydam(r.solukIkincil, 0.7)} boy={10} ortala style={s.yatay24} testID="vip-guardrail">
        {sT('vip.guardrail', '')}
      </SezonYazi>
    </ScrollView>
  );
};

export const VipEkrani: React.FC = () => {
  const r = useSezonRenkleri();
  const navigation = useNavigation<NavigationProp<any>>();
  const durum = useVipDeposu(st => st.durum);
  const yukleniyor = useVipDeposu(st => st.yukleniyor);
  const tazeyseGetir = useVipDeposu(st => st.tazeyseGetir);
  useFocusEffect(useCallback(() => tazeyseGetir(), [tazeyseGetir]));
  return (
    <SezonSayfasi baslik={sT('page.vip', 'VIP')} testID="sk-vip">
      {durum?.available ? (
        <Icerik d={durum} r={r} navigation={navigation} />
      ) : yukleniyor ? (
        <Yukleniyor renk={r.menekse} />
      ) : (
        <MuhurluDurum testID="vip-muhurlu" ikon="crown" baslik="Sealed." govde={sT('vip.sealed.body', '')} />
      )}
    </SezonSayfasi>
  );
};

const s = StyleSheet.create({
  govde: { paddingTop: 8, paddingBottom: 48, gap: 16 },
  taht: { minHeight: 210, alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 8 },
  hale: { position: 'absolute', width: 224, height: 224, borderRadius: 112, top: -6 },
  kaideAlani: { alignItems: 'center', justifyContent: 'flex-end', height: 120, marginTop: 2 },
  kaide: { position: 'absolute', bottom: -22 },
  cerceve: { alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 0 } },
  cerceveIc: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  oyma: { position: 'absolute', top: 1 },
  ust8: { marginTop: 8 },
  ust4: { marginTop: 4 },
  yatay16: { paddingHorizontal: 16, gap: 4 },
  yatay24: { paddingHorizontal: 24 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satirArasi: { flexDirection: 'row', justifyContent: 'space-between' },
  esnek: { flex: 1 },
  kart: { marginHorizontal: 16, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, gap: 8, shadowOffset: { width: 0, height: 0 } },
  kartYatay: {
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  icHalka: { borderWidth: 1, margin: 3 },
  perkGolgesi: { shadowRadius: 10 },
  basamak: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  perkSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  zirve: { marginHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
});

export default VipEkrani;
