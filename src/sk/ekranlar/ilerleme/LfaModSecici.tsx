/**
 * LFA mod kartı + seçici (A-18; iOS `LFAModeStickyHeader` · `LFAPairSelectCard`
 * · `LFAModeSelectSheet` · `LFAModeRouter`). Streak Hub = `.hub` modu.
 *
 * Varışlar kabuğun yol tablosundan (`yolYurut`): Android'de ekranı olmayan
 * mod (Information → tutorials) dürüst boş köke çıkar; uydurma varış yok.
 * Sheet Android'in geri hareketiyle kapanır (iOS'ta aşağı çekme).
 * ⚠ Rank: iOS `pushLeaderBoard(context: .lfa)`; RN `Leaderboard` bağlam
 *   almıyor (`leaderboards` yolu) — bağlam farkı DURUM'da A-12'ye yazılı.
 */
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text } from '../../harf/Metin';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../tema';
import { yolYurut } from '../../kabuk/yol';
import type { SkYol } from '../../kabuk/sozlesme';
import { t } from './dil';
import { IlerlemeIkon } from './ikon';
import { Bas, Yazi, alfa, hex, inter } from './ortak';

export type LfaModu = 'core' | 'hub' | 'laser' | 'equipment' | 'rank' | 'information';

/** iOS `LFAMode` — başlık iki dilde EN (mod adı), alt satır çevrilir. */
export const LFA_MODLARI: Record<LfaModu, { baslik: string; glif: string; yol: SkYol }> = {
  core: { baslik: 'LFA Core', glif: 'scope', yol: 'lfaPlay' },
  hub: { baslik: 'LFA Hub', glif: 'rectangle.grid.2x2.fill', yol: 'streakHub' },
  laser: { baslik: 'LFA Laser', glif: 'bolt.fill', yol: 'lfaLaser' },
  equipment: { baslik: 'LFA Equipment', glif: 'wrench.adjustable.fill', yol: 'lfaEquipment' },
  rank: { baslik: 'LFA Rank', glif: 'trophy.fill', yol: 'leaderboards' },
  information: { baslik: 'LFA Information', glif: 'questionmark.circle.fill', yol: 'tutorials' },
};
/** E-14 kümeleri — rotalar AYNEN, yalnız gruplama. */
export const LFA_MOD_GRUPLARI: ReadonlyArray<[string, LfaModu[]]> = [
  ['lfa.mode.group.play', ['core', 'laser']],
  ['lfa.mode.group.manage', ['hub', 'equipment', 'rank', 'information']],
];

/**
 * iOS `LFAPairSelectCard.Chrome`. `kart` (varsayılan — öteki beş mod aynen) ya da `lento`: yalnız LFA
 * Core sahnesi (V21 «kapıdaki slab lento olur»). Lento dolgusuz; odanın koyu tonuyla (`rdlDerinlik`)
 * örter — üst kenar yumuşar (0 → %94, 0,35'te), ekran kenarına ve tepeye taşar (yatay 16, üst 12) —
 * ve kirişin altında kuşanılan aksanın %18'i, 0,5 pt hairline (X60-548b G2: usta kirişin ALTINDAN belirir).
 */
export type LfaModKabugu = { tur: 'kart' } | { tur: 'lento'; cizgi: string };

export const LfaModKarti: React.FC<{ simdiki: LfaModu; kabuk?: LfaModKabugu; sag?: React.ReactNode }> = ({
  simdiki,
  kabuk = { tur: 'kart' },
  sag,
}) => {
  const tema = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const [acik, setAcik] = useState(false);
  const insets = useSafeAreaInsets();
  const vurgu = hex(tema, 'vurgu');
  const mod = LFA_MODLARI[simdiki];
  const sec = (m: LfaModu) => {
    setAcik(false);
    if (m === simdiki) return; // aynı sayfa: sheet kapanır, gezinme yok
    yolYurut(LFA_MODLARI[m].yol, navigation);
  };
  return (
    <>
      <Bas
        testID="lfa-mod-karti"
        onPress={() => setAcik(true)}
        style={[stiller.kart, kabuk.tur === 'kart' ? [stiller.borderRadius12, { backgroundColor: tema.renk.kart }] : null]}
      >
        {kabuk.tur === 'lento' ? <Lento derinlik={hex(tema, 'derinlik')} cizgi={kabuk.cizgi} /> : null}
        <View style={[stiller.ikonDaire, { backgroundColor: alfa(vurgu, 0.15) }]}>
          <IlerlemeIkon ad={mod.glif} boy={16} renk={vurgu} />
        </View>
        <View style={stiller.metinler}>
          <View style={stiller.satir}>
            <Text style={[inter(13, 'semibold'), { color: tema.renk.metin }]}>{mod.baslik}</Text>
            <IlerlemeIkon ad="chevron.right" boy={14} renk={tema.renk.soluk} />
          </View>
          <Text numberOfLines={1} style={[inter(11, 'regular'), { color: tema.renk.soluk }]}>
            {t(`lfa.mode.sub.${simdiki}`)}
          </Text>
        </View>
        {sag}
      </Bas>
      <Modal visible={acik} animationType="slide" onRequestClose={() => setAcik(false)}>
        <View testID="lfa-mod-secici" style={[stiller.sayfa, { backgroundColor: tema.renk.derinlik, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }]}>
          <Text style={[inter(16, 'semibold'), stiller.sayfaBaslik, { color: tema.renk.metin }]}>{t('lfa.pair.selectMode')}</Text>
          <ScrollView contentContainerStyle={stiller.liste}>
            {LFA_MOD_GRUPLARI.map(([grup, modlar]) => (
              <View key={grup} style={stiller.grup}>
                <Yazi rol="satir" renk={tema.renk.soluk} style={stiller.grupBaslik}>
                  {t(grup)}
                </Yazi>
                {modlar.map(m => {
                  const secili = m === simdiki;
                  return (
                    <Bas
                      key={m}
                      testID={`lfa-mod-${m}`}
                      hisTuru="secim"
                      onPress={() => sec(m)}
                      style={[
                        stiller.secenek,
                        {
                          // X127-3: mod satırı gömük zemin (iOS `LFAPairSelectCard` `rdlCukur(0.4 / 0.2)`).
                          backgroundColor: tema.renk.cukur(secili ? 0.4 : 0.2),
                          borderColor: alfa(vurgu, secili ? 0.4 : 0),
                        },
                      ]}
                    >
                      <View style={[stiller.ikonDaire, { backgroundColor: alfa(vurgu, 0.15) }]}>
                        <IlerlemeIkon ad={LFA_MODLARI[m].glif} boy={16} renk={vurgu} />
                      </View>
                      <View style={stiller.metinler}>
                        <Text style={[inter(14, 'bold'), { color: secili ? vurgu : tema.renk.metin }]}>{LFA_MODLARI[m].baslik}</Text>
                        <Text style={[inter(12, 'medium'), { color: tema.renk.soluk }]}>{t(`lfa.mode.sub.${m}`)}</Text>
                      </View>
                      {secili ? <IlerlemeIkon ad="checkmark" boy={14} renk={vurgu} /> : null}
                    </Bas>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
};

const Lento: React.FC<{ derinlik: string; cizgi: string }> = ({ derinlik, cizgi }) => (
  <View testID="lfa-mod-lento" pointerEvents="none" style={stiller.lento}>
    <Svg width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="lento" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={derinlik} stopOpacity={0} />
          <Stop offset="0.35" stopColor={derinlik} stopOpacity={0.94} />
          <Stop offset="1" stopColor={derinlik} stopOpacity={0.94} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#lento)" />
    </Svg>
    <View testID="lfa-mod-lento-cizgi" style={[stiller.lentoCizgi, { backgroundColor: cizgi }]} />
  </View>
);

const stiller = StyleSheet.create({
  lento: { position: 'absolute', left: -16, right: -16, top: -12, bottom: 0 },
  lentoCizgi: { position: 'absolute', left: 16, right: 16, bottom: 0, height: 0.5 },
  kart: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginHorizontal: 16, marginTop: 12 },
  ikonDaire: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  metinler: { flex: 1, gap: 2 },
  satir: { flexDirection: 'row', alignItems: 'center' },
  sayfa: { flex: 1 },
  sayfaBaslik: { paddingHorizontal: 16, paddingBottom: 12 },
  liste: { paddingHorizontal: 16, gap: 8 },
  grup: { gap: 8 },
  grupBaslik: { paddingTop: 4 },
  secenek: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  borderRadius12: { borderRadius: 12 },
});
