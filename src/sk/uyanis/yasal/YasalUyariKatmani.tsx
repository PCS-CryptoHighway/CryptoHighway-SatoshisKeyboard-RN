/**
 * Yasal uyarı KATMANI (A-8) — iOS `DisclaimerModal`. Sheet/cover DEĞİL, kökün
 * üstünde bir katman: kaydırarak, dışına dokunarak ya da Android geri tuşuyla
 * KAPANMAZ; tek çıkış "I Understand" (iOS `disclaimer_kapanmaz_guard`).
 * Kabul edilmeden uyanışın intro saati BAŞLAMAZ (`kabulEdildi`).
 *
 * Ölçüler iOS'unki: kart köşe 16 · başlık 20/900 · gövde mono 12 (%78) ·
 * kabul düğmesi 13/900 · 2 aralık · büyük harf. Renk SK rolleri (Default teması).
 */
import React, { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useYasal, yasal } from './yasal';
import { UYazi, Giris, r, alfa } from '../ekran/parcalar';
import { fx } from '../../fx/fx';

export const YasalUyariKatmani: React.FC<{ kabulEdildi?: () => void }> = ({ kabulEdildi }) => {
  const acik = useYasal(s => s.acik);
  useYasal(s => s.veri);
  const c = r();

  useEffect(() => {
    if (!acik) return;
    const alt = BackHandler.addEventListener('hardwareBackPress', () => true); // kapanmaz
    return () => alt.remove();
  }, [acik]);

  if (!acik) return null;
  const m = yasal.metin();
  return (
    <View style={[StyleSheet.absoluteFill, s.perde, { backgroundColor: c.zemin }]} testID="sk-yasal-uyari">
      <Giris olcek={0.96} style={s.ortala}>
        <View style={[s.kart, { backgroundColor: c.kart, borderColor: alfa(c.vurgu, 0.1) }]}>
          <View style={s.marka}>
            <View style={[s.nokta, { backgroundColor: c.vurgu }]} />
            <UYazi rol="bolum" renk={c.vurgu}>CRYPTOHIGHWAY</UYazi>
          </View>
          <UYazi rol="kartBasligi" renk={c.metin} style={s.baslik}>{m.firstLaunch.title}</UYazi>
          <View style={[s.cizgi, { backgroundColor: c.cizgi }]} />
          <ScrollView style={s.govde} showsVerticalScrollIndicator={false}>
            <UYazi rol="satirMetni" renk={alfa(c.metin, 0.78)} style={s.govdeMetni}>{m.firstLaunch.body}</UYazi>
          </ScrollView>
          <View style={[s.cizgi, { backgroundColor: c.cizgi }]} />
          <Pressable
            testID="sk-yasal-kabul"
            accessibilityRole="button"
            onPress={() => {
              fx.his('success');
              yasal.kabul();
              kabulEdildi?.();
            }}
            style={[s.kabul, { backgroundColor: c.vurgu }]}
          >
            <UYazi rol="dugme" renk={c.vurguUstu} tekSatir style={s.kabulYazi}>{m.firstLaunch.acceptLabel} →</UYazi>
          </Pressable>
        </View>
      </Giris>
    </View>
  );
};

const s = StyleSheet.create({
  perde: { justifyContent: 'center', paddingHorizontal: 20, zIndex: 50, elevation: 50 },
  ortala: { width: '100%' },
  kart: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  marka: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 24, paddingHorizontal: 24 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  baslik: { fontSize: 20, fontWeight: '900', marginTop: 12, paddingHorizontal: 24 },
  cizgi: { height: StyleSheet.hairlineWidth, marginHorizontal: 24, marginTop: 20 },
  govde: { maxHeight: 420 },
  govdeMetni: { paddingHorizontal: 24, paddingVertical: 16, lineHeight: 18 },
  kabul: { marginHorizontal: 20, marginTop: 20, marginBottom: 24, borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  kabulYazi: { fontSize: 13, fontWeight: '900', letterSpacing: 2 },
});
