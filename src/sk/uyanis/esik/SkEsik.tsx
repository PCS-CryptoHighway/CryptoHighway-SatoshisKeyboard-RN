/**
 * SK EŞİĞİ (A-8) — iOS `SK/Esik/SKEsik.swift` (h.53, M0 sırası):
 * Logo + görünüm seçici → CONTINUE → Disclaimer (kabul edilmediyse) → Guest
 * (17+ · SET OUT). Kapı uyanışla aynı bayrağın arkasında (`YAYINDA`); kapalıyken
 * bugünkü CH eşiği AYNEN (`AuthNavigator`).
 *
 * SEÇİCİ: Renkler — bugün yalnız Default (Simple/Focus M1-E kontrast kapısı
 * yeşil olana dek gizli, iOS `seciciyeAcik` ile aynı). Yazı — iOS'un kuralı
 * "listede YALNIZ pakette ailesi olan presetler": Android paketinde Inter YOK
 * ⇒ Auto + Mono. Seçim iOS'un anahtarlarıyla (`sk_tema` · `sk_yazi`) saklanır;
 * temayı ekrana uygulamak A-7'nin (`src/sk/tema/**`) işidir.
 */
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Logo from '../../../components/Logo';
import { PALETLER } from '../../kabuk/tema';
import { ut } from '../metin';
import { fx } from '../../fx/fx';
import { useYasal, yasal } from '../yasal/yasal';
import { YasalUyariKatmani } from '../yasal/YasalUyariKatmani';
import { UYazi, alfa, dinamik, r } from '../ekran/parcalar';
import { OLCU } from '../../kabuk/tema';

export const TEMA_ANAHTARI = 'sk_tema';
export const YAZI_ANAHTARI = 'sk_yazi';

type Tema = { id: 'default'; ad: string };
const TEMALAR: Tema[] = [{ id: 'default', ad: 'Default' }];
type Yazi = 'auto' | 'mono';
const YAZILAR: Yazi[] = ['auto', 'mono'];
const yaziAdi = (y: Yazi) => (y === 'auto' ? ut('esik.otomatik') : 'Mono');

const RenkOrnegi: React.FC = () => {
  const p = PALETLER.default;
  return (
    <View style={s.ornek} accessibilityElementsHidden>
      {[p.zemin, p.kart, p.vurgu, p.amber].map(h => (
        <View key={h} style={[s.kare, { backgroundColor: `#${h}`, borderColor: r().cizgi }]} />
      ))}
    </View>
  );
};

export const SkEsik: React.FC = () => {
  const c = r();
  const nav = useNavigation() as unknown as { navigate: (a: string) => void };
  const ust = useSafeAreaInsets().top;
  const [sayfa, setSayfa] = useState<'renkler' | 'yazi' | null>(null);
  const [yazi, setYazi] = useState<Yazi>('auto');
  const [uyariAdimi, setUyariAdimi] = useState(false);
  const yasalAcik = useYasal(s2 => s2.acik);

  useEffect(() => {
    yasal.yukle();
    AsyncStorage.getItem(YAZI_ANAHTARI).then(v => v === 'mono' && setYazi('mono')).catch(() => {});
  }, []);
  // Uyarı adımı açıkken kabul geldi → misafir kapısı.
  useEffect(() => {
    if (uyariAdimi && !yasalAcik) {
      setUyariAdimi(false);
      nav.navigate('SkMisafir');
    }
  }, [uyariAdimi, yasalAcik, nav]);

  const yaziSec = (y: Yazi) => {
    setYazi(y);
    if (y === 'auto') AsyncStorage.removeItem(YAZI_ANAHTARI).catch(() => {});
    else AsyncStorage.setItem(YAZI_ANAHTARI, y).catch(() => {});
  };

  /** CONTINUE: disclaimer kabul edilmemişse önce o (sıra h.53), sonra GUEST. */
  const devam = () => {
    fx.his('light');
    if (useYasal.getState().acik) setUyariAdimi(true);
    else nav.navigate('SkMisafir');
  };

  const satir = (etiket: string, deger: React.ReactNode, eylem: () => void, id: string) => (
    <Pressable
      testID={id}
      accessibilityRole="button"
      onPress={() => {
        fx.his('light');
        eylem();
      }}
      style={[s.secici, { backgroundColor: c.kart, borderColor: c.cizgi }]}
    >
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{etiket}</UYazi>
      <View style={s.satir8}>
        {deger}
        <UYazi rol="satirMetni" renk={c.soluk}>›</UYazi>
      </View>
    </Pressable>
  );

  return (
    <View style={[s.kok, { backgroundColor: c.zemin, paddingTop: ust + 64 }]} testID="sk-esik">
      <View style={s.marka}>
        <Logo size={120} style={null} />
        <UYazi rol="kartBasligi" renk={c.vurgu} tekSatir style={[s.markaYazi, dinamik({ textShadowColor: alfa(c.vurgu, 0.35), textShadowRadius: 24 })]}>
          {ut('esik.marka')}
        </UYazi>
        <UYazi rol="satirMetni" renk={c.metin} tekSatir style={s.altBaslik}>{ut('esik.altbaslik')}</UYazi>
        <UYazi rol="etiket" renk={c.soluk} tekSatir style={s.ust24}>{ut('esik.slogan')}</UYazi>
      </View>
      <View style={s.esnek} />
      <View>
        <UYazi rol="etiket" renk={c.soluk} tekSatir style={s.alt4}>{ut('esik.secici')}</UYazi>
        {satir(ut('esik.renkler'), (
          <>
            <RenkOrnegi />
            <UYazi rol="kartBasligi" renk={c.metin} tekSatir>{TEMALAR[0].ad}</UYazi>
          </>
        ), () => setSayfa('renkler'), 'sk-esik-renkler')}
        <View style={s.bosluk8} />
        {satir(ut('esik.yazi'), (
          <>
            <UYazi rol="kartBasligi" renk={c.metin}>Aa</UYazi>
            <UYazi rol="kartBasligi" renk={c.metin} tekSatir>{yaziAdi(yazi)}</UYazi>
          </>
        ), () => setSayfa('yazi'), 'sk-esik-yazi')}
        <Pressable testID="sk-esik-devam" accessibilityRole="button" onPress={devam} style={[s.devam, { backgroundColor: c.vurgu }]}>
          <UYazi rol="dugme" renk={c.vurguUstu} tekSatir>{ut('esik.devam')}</UYazi>
        </Pressable>
        <UYazi rol="bilgi" renk={c.soluk} tekSatir style={s.notSatiri}>{ut('esik.ayarlar')}</UYazi>
      </View>

      <Modal visible={sayfa != null} transparent animationType="slide" onRequestClose={() => setSayfa(null)}>
        <Pressable style={[s.arka, dinamik({ backgroundColor: c.ortu(0.45) })]} onPress={() => setSayfa(null)} accessibilityElementsHidden />
        <View style={[s.sheet, { backgroundColor: c.kart }]}>
          <View style={s.sheetBaslik}>
            <UYazi rol="kartBasligi" renk={c.metin} tekSatir>{ut(sayfa === 'renkler' ? 'esik.renkler' : 'esik.yazi')}</UYazi>
            <Pressable accessibilityRole="button" onPress={() => { fx.his('light'); setSayfa(null); }} style={s.hedef}>
              <UYazi rol="dugme" renk={c.metin} tekSatir>{ut('esik.tamam')}</UYazi>
            </Pressable>
          </View>
          <ScrollView>
            {sayfa === 'renkler'
              ? TEMALAR.map(t => (
                  <SeciciSatiri key={t.id} secili baslik={t.ad} aciklama={ut(`esik.tema.${t.id}`)} ornek={<RenkOrnegi />} sec={() => {
                    AsyncStorage.setItem(TEMA_ANAHTARI, 'varsayilan').catch(() => {});
                  }} />
                ))
              : YAZILAR.map(y => (
                  <SeciciSatiri
                    key={y}
                    secili={yazi === y}
                    baslik={yaziAdi(y)}
                    aciklama={y === 'auto' ? `${ut('esik.otomatik.aciklama')} · Mono` : ut('esik.yazi.mono').replace('SF Mono', 'Mono')}
                    ornek={<UYazi rol="kartBasligi" renk={c.metin} style={s.aa40}>Aa</UYazi>}
                    sec={() => yaziSec(y)}
                  />
                ))}
          </ScrollView>
        </View>
      </Modal>
      {uyariAdimi && <YasalUyariKatmani />}
    </View>
  );
};

const SeciciSatiri: React.FC<{ secili: boolean; baslik: string; aciklama: string; ornek: React.ReactNode; sec: () => void }> = ({ secili, baslik, aciklama, ornek, sec }) => {
  const c = r();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: secili }}
      onPress={() => {
        fx.his('light');
        sec();
      }}
      style={[s.secenek, { borderBottomColor: c.cizgi }]}
    >
      {ornek}
      <View style={s.esnekAralik}>
        <UYazi rol="kartBasligi" renk={c.metin} tekSatir>{baslik}</UYazi>
        <UYazi rol="bilgi" renk={c.soluk}>{aciklama}</UYazi>
      </View>
      {secili && <UYazi rol="kartBasligi" renk={c.vurgu}>✓</UYazi>}
    </Pressable>
  );
};

const s = StyleSheet.create({
  kok: { flex: 1, paddingHorizontal: 16, paddingBottom: 24 },
  marka: { alignItems: 'center' },
  markaYazi: { fontSize: 24, letterSpacing: 2, marginTop: 8 },
  altBaslik: { fontSize: 13, letterSpacing: 3, marginTop: 2 },
  secici: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 12, borderRadius: OLCU.kartKosesi, borderWidth: 1 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ornek: { flexDirection: 'row', gap: 4 },
  kare: { width: 14, height: 14, borderRadius: 4, borderWidth: 1 },
  devam: { marginTop: 16, height: 44, borderRadius: OLCU.dugmeKosesi, alignItems: 'center', justifyContent: 'center' },
  arka: { flex: 1 },
  sheet: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32, maxHeight: '60%' },
  sheetBaslik: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hedef: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  secenek: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingVertical: 8, borderBottomWidth: 1 },
  ust24: { marginTop: 24 },
  esnekAralik: { flex: 1, gap: 2 },
  esnek: { flex: 1 },
  alt4: { marginBottom: 4 },
  bosluk8: { height: 8 },
  notSatiri: { marginTop: 8, textAlign: 'center' },
  aa40: { width: 40 },
});
