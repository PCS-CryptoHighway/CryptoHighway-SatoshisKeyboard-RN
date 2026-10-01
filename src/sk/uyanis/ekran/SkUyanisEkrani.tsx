/**
 * UYANIŞ KÖKÜ (A-8) — iOS `SKUyanisRoot.swift`.
 *
 * KÖK İNCE: akış nesnesi bir kez kurulur; kök hiçbir akış alanını okumaz,
 * yapraklar (`Sahne`, şerit, fiyat satırı, yasal katman) yalnız okudukları
 * alana abonedir. Katman sırası iOS'unki: sahne → parçacık (dokunuşu yutmaz)
 * → yasal uyarı (tek çıkış kabul; kabul edilmeden intro saati BAŞLAMAZ).
 * ⓘ açıkken akışın vuruş saati DURUR (KARAR 10): genel ⓘ paneli
 * (`useSheetStore.present`) ya da cüzdan sheet'inin kendi ⓘ'si.
 *
 * GİRİŞ (Android): iOS gibi yalnız dev probe'u (`esik/probe.ts` ›
 * `uyanisProbuKabukta`; çekmece ONBOARDING A-23 turuna gider — orkestra 10-01).
 * Doğal kapı iOS gibi `YAYINDA=false` ile kapalı. Çıkış "Open the terminal":
 * SK › Fun › Terminal (`kayit.tamamla`), ekran sökülür.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSheetStore } from '../../../store/sheetStore';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { SkKlavyeSanati } from '../../klavye/SkKlavyeSanati';
import { SkParcacikKatmani } from '../../fx/SkParcacikKatmani';
import { sistemSaati } from '../cekirdek/zamanlayici';
import { sira, KLAVYE_BELIRME_MS } from '../cekirdek/vuruslar';
import type { UyanisVaris } from '../cekirdek/kapi';
import { UyanisAkisi } from '../akis';
import { akisKur, useAkis } from '../useAkis';
import { uyanisProbu } from '../servis/kayit';
import { useYasal, yasal } from '../yasal/yasal';
import { YasalUyariKatmani } from '../yasal/YasalUyariKatmani';
import { dunyaRotasi } from '../../kabuk/SkAltNavigator';
import { AISatiri, FiyatSatiri, GirisSatirlari, Istem, Serit } from './Ust';
import { Siralama, StrikeCanliSahne, StrikeSonucKarti, StrikeTeklifi } from './Strike';
import { BaglantiKarti, KimlikSahnesi } from './Baglanti';
import { ArcadeAlev, ArcadeCagrisi, ArcadeKilitli, ArcadeSonucu } from './Arcade';
import { GoldSayaci, UcanGold, type Kutu } from './Gold';
import { r } from './parcalar';

const simdi = sistemSaati.simdi;

export const SkUyanisEkrani: React.FC = () => {
  const navigation = useNavigation();
  const [akis, setAkis] = useState<UyanisAkisi | null>(null);

  const bitis = useCallback(
    (v: UyanisVaris) => {
      // SK › Fun › Terminal: pil ve dünya `kayit.tamamla`da seçildi; ekran sökülür.
      const nav = navigation as unknown as { goBack: () => void; canGoBack: () => boolean; navigate: (a: string, p?: object) => void };
      if (nav.canGoBack()) nav.goBack();
      if (v === 'skFunTerminal') nav.navigate(dunyaRotasi('terminal'), { screen: 'SkKok' });
    },
    [navigation],
  );

  useEffect(() => {
    let iptal = false;
    let kurulan: UyanisAkisi | null = null;
    yasal.yukle();
    akisKur(uyanisProbu.baslangic() ?? 'intro', bitis).then(a => {
      if (iptal) return a.sok();
      kurulan = a;
      setAkis(a);
    });
    return () => {
      iptal = true;
      kurulan?.sok();
    };
  }, [bitis]);

  if (!akis) return <View style={[StyleSheet.absoluteFill, { backgroundColor: r().zemin }]} />;
  return <UyanisKoku akis={akis} />;
};

const UyanisKoku: React.FC<{ akis: UyanisAkisi }> = ({ akis }) => {
  // ⓘ: genel panel ya da sheet içi sayfa → vuruş saati durur.
  const panelAcik = useSheetStore(s => s.present != null);
  const [icBilgi, setIcBilgi] = useState(false);
  useEffect(() => akis.bilgiDurumu(panelAcik || icBilgi), [akis, panelAcik, icBilgi]);

  // Yasal uyarı kabul edilmeden saat başlamaz (iOS `SKUyanisDisclaimerKatmani`).
  const yasalAcik = useYasal(s => s.acik);
  const denetlendi = useYasal(s => s.denetlendi);
  useEffect(() => {
    if (denetlendi && !yasalAcik) akis.saatiBaslat();
  }, [akis, denetlendi, yasalAcik]);

  const koken = useRef({ x: 0, y: 0 });
  const kap = useRef<View>(null);
  return (
    <View
      ref={kap}
      style={[StyleSheet.absoluteFill, { backgroundColor: r().zemin }]}
      onLayout={() => kap.current?.measureInWindow((x, y) => (koken.current = { x, y }))}
      testID="sk-uyanis"
    >
      <Sahne akis={akis} koken={koken.current} icBilgi={setIcBilgi} />
      <SkParcacikKatmani />
      <YasalUyariKatmani />
    </View>
  );
};

/** Vuruşa göre gövde — yaprak (akışın alanlarını okuyan). */
const Sahne: React.FC<{ akis: UyanisAkisi; koken: { x: number; y: number }; icBilgi: (a: boolean) => void }> = ({ akis, koken, icBilgi }) => {
  const ust = useSafeAreaInsets().top;
  const vurus = useAkis(akis, d => d.vurus);
  const introBaslangic = useAkis(akis, d => d.introBaslangic);
  const uyanikBaslangic = useAkis(akis, d => d.uyanikBaslangic);
  const aiAnahtari = useAkis(akis, d => d.aiCumleAnahtari);
  const klavyeGorunur = useAkis(akis, d => d.klavyeGorunur);
  const strikeSayisi = useAkis(akis, d => d.strikeSayisi);
  const uyanma = useAkis(akis, d => d.uyanmaBaslangic);
  const kokenTus = useAkis(akis, d => d.koken);
  const isi = useAkis(akis, d => d.klavyeIsisi);
  const nabiz = useAkis(akis, d => d.klavyeNabzi);
  const disFlas = useAkis(akis, d => d.klavyeFlasi);
  const sonuc = useAkis(akis, d => d.strikeSonucu);
  const streak = useAkis(akis, d => d.arcadeGiris?.streakDays ?? null);

  const [klavye, setKlavye] = useState<Kutu>({ x: 0, y: 0, w: 0, h: 0 });
  const [goldRozet, setGoldRozet] = useState<Kutu | null>(null);
  const [goldSayac, setGoldSayac] = useState<Kutu | null>(null);

  const introTamam = sira(vurus) >= sira('prompt');
  const uyandi = sira(vurus) >= sira('waking');
  const fiyatVar = sira(vurus) >= sira('awake');
  const paragon = sira(vurus) >= sira('strike-live') || strikeSayisi > 0;

  // Klavye belirmesi 1.400 ms · fiyat satırı 0,7 sn (yer tutar, klavye oynamaz).
  const klavyeOp = useRef(new Animated.Value(klavyeGorunur ? 1 : 0)).current;
  const fiyatOp = useRef(new Animated.Value(fiyatVar ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(klavyeOp, { toValue: klavyeGorunur ? 1 : 0, duration: KLAVYE_BELIRME_MS, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [klavyeGorunur, klavyeOp]);
  useEffect(() => {
    Animated.timing(fiyatOp, { toValue: fiyatVar ? 1 : 0, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [fiyatVar, fiyatOp]);

  const klavyeCercevesi = useCallback(
    (k: Kutu) => {
      akis.klavyeCercevesi = k;
      setKlavye(k);
    },
    [akis],
  );
  const basildi = useCallback((kod: string, n: { x: number; y: number } | null) => akis.tusaBasildi(kod, n), [akis]);
  const sahne = useMemo(() => {
    switch (vurus) {
      case 'prompt':
        return <Istem />;
      case 'awake':
        return uyanikBaslangic != null ? <AISatiri uyanikBaslangic={uyanikBaslangic} anahtar={aiAnahtari} simdi={simdi} /> : null;
      case 'strike-offer':
        return <StrikeTeklifi akis={akis} simdi={simdi} />;
      case 'strike-live':
        return <StrikeCanliSahne akis={akis} simdi={simdi} />;
      case 'strike-result':
      case 'leaderboard':
        return sonuc ? <StrikeSonucKarti key={sonuc.strikeId} akis={akis} sonuc={sonuc} goldCercevesi={setGoldRozet} /> : null;
      case 'connect':
        return <BaglantiKarti akis={akis} bilgiAcik={icBilgi} />;
      case 'identity':
        return <KimlikSahnesi akis={akis} simdi={simdi} />;
      case 'arcade-call':
        return <ArcadeCagrisi akis={akis} simdi={simdi} />;
      case 'arcade-locked':
        return <ArcadeKilitli akis={akis} simdi={simdi} />;
      case 'arcade-result':
        return <ArcadeSonucu akis={akis} />;
      default:
        return null;
    }
  }, [vurus, akis, uyanikBaslangic, aiAnahtari, sonuc, icBilgi]);

  return (
    <View style={[s.kok, { paddingTop: ust }]}>
      <Serit />
      <View style={s.govde}>
        {sira(vurus) < sira('strike-live') && introBaslangic != null && (
          <GirisSatirlari introBaslangic={introBaslangic} introTamam={introTamam} uyandi={uyandi} introda={vurus === 'intro'} simdi={simdi} />
        )}
        <View style={s.dikey12}>
          <Animated.View
            pointerEvents={fiyatVar ? 'auto' : 'none'}
            importantForAccessibility={fiyatVar ? 'auto' : 'no-hide-descendants'}
            style={{ opacity: fiyatOp, transform: [{ translateY: fiyatOp.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }] }}
          >
            <FiyatSatiri sesli={vurus === 'awake' || vurus === 'strike-offer'} />
          </Animated.View>
          <Animated.View style={{ opacity: klavyeOp }}>
            <SkKlavyeSanati
              kademe={paragon ? 'paragon' : 'standard'}
              uyanik={uyandi}
              uyanmaAni={uyanma}
              koken={kokenTus}
              basildi={basildi}
              isi={isi}
              nabizAni={nabiz}
              disFlas={disFlas}
              cerceve={klavyeCercevesi}
            />
            {/* Kasanın İÇİNDE: daire alt çerçeve çizgisini kesmesin (iOS denetim 11). */}
            <View style={s.klavyeBilgi}>
              <SkBilgiDugmesi kimlik="landing.keyboard" />
            </View>
          </Animated.View>
        </View>
        <View style={s.dikey12}>{sahne}</View>
      </View>
      <View style={[s.gold, { top: ust + 32 }]}>
        <GoldSayaci cerceve={setGoldSayac} />
      </View>
      <UcanGold kalkis={goldRozet} hedef={goldSayac} koken={koken} />
      {vurus === 'arcade-locked' && streak != null && <ArcadeAlev gun={streak} klavye={klavye} koken={koken} />}
      {vurus === 'leaderboard' && sonuc?.field && <Siralama key={sonuc.strikeId} sonuc={sonuc} alan={sonuc.field} />}
    </View>
  );
};

const s = StyleSheet.create({
  kok: { flex: 1 },
  govde: { flex: 1, paddingHorizontal: 16, paddingTop: 32, gap: 16 },
  dikey12: { gap: 12, alignItems: 'stretch' },
  klavyeBilgi: { position: 'absolute', right: 6, bottom: 6 },
  gold: { position: 'absolute', right: 12 },
});

