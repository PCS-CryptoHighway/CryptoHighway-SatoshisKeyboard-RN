/**
 * LFA mod kartı + seçim sayfası — iOS `LFAModeStickyHeader` / `LFAPairSelectCard` /
 * `LFAModeSelectSheet` / `LFAModeRouter` (A-23).
 *
 * LFA ailesinin altı sayfası (Core · Hub · Laser · Equipment · Rank · Information)
 * bu kartı başlığın altında taşır; dokun → mod seçimi → o sayfanın YOLU
 * (`yolYurut`: ekranı varsa ekran, yoksa dürüst boş kök). Bugün yalnız Rehber
 * (Information) kullanır; LFA ekranlarının sahibi (A-12) aynı bileşeni alır —
 * ikinci kopya yazılmaz.
 *
 * Bilinen fark: iOS Rank → `pushLeaderBoard(context: .lfa)`; RN `Leaderboard`
 * rotası bağlam parametresi almıyor (types.ts `Leaderboard: undefined`) → LFA
 * bağlamı Android'de taşınmaz (A-12).
 */
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema, type Tema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { LFA_MODLARI, LFA_MOD_GRUPLARI, LFA_MOD_SECIM_BASLIGI, type LfaModu } from './icerik';
import { buyuk, metin } from './dil';
import { renk } from './renk';
import { RehberIkon } from './ikon';
import { Atmosfer, O, inter } from './bilesenler';

const IkonHalkasi: React.FC<{ t: Tema; ikon: string }> = ({ t, ikon }) => (
  <View style={[stil.halka, { backgroundColor: renk('brandCyan', t, 0.15) }]}>
    <RehberIkon ad={ikon} boy={16} renk={renk('brandCyan', t)} />
  </View>
);

/** `LFAModeRouter.go` — aynı sayfadaysa gezinme yok. */
export const lfaModunaGit = (hedef: LfaModu, simdiki: LfaModu, navigation: NavigationProp<any>): boolean =>
  hedef === simdiki ? false : yolYurut(LFA_MODLARI[hedef].yol, navigation);

export const LfaModBasligi: React.FC<{ simdiki: LfaModu }> = ({ simdiki }) => {
  const t = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const [acik, setAcik] = useState(false);
  const mod = LFA_MODLARI[simdiki];
  const soluk = renk('colorTextMutedDark', t);
  return (
    <>
      <Pressable
        testID="rehber-lfa-mod-karti"
        accessibilityRole="button"
        onPress={() => {
          his();
          setAcik(true);
        }}
        style={({ pressed }) => [stil.kart, { backgroundColor: t.renk.kart, opacity: pressed ? 0.85 : 1 }]}
      >
        <IkonHalkasi t={t} ikon={mod.ikon} />
        <View style={[O.esnek, O.bosluk2]}>
          <View style={O.satir}>
            <Text style={[inter(13, 'semibold'), { color: t.renk.metin }]}>{mod.baslik}</Text>
            <RehberIkon ad="chevron.right" boy={16} renk={soluk} />
          </View>
          <Text numberOfLines={1} style={[inter(11, 'regular'), { color: soluk }]}>{metin(mod.alt)}</Text>
        </View>
      </Pressable>
      <Modal visible={acik} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setAcik(false)}>
        <View testID="rehber-lfa-mod-secimi" style={O.esnek}>
          <Atmosfer t={t} />
          <Text style={[inter(16, 'semibold'), stil.secimBasligi, { color: t.renk.metin }]}>{metin(LFA_MOD_SECIM_BASLIGI)}</Text>
          <View style={stil.gruplar}>
            {LFA_MOD_GRUPLARI.map(([grup, modlar]) => (
              <View key={grup.a} style={O.bosluk8}>
                <Text style={[t.yazi.satir, O.donusumYok, stil.grup, { color: soluk }]}>{buyuk(metin(grup))}</Text>
                {modlar.map(m => {
                  const secili = m === simdiki;
                  const d = LFA_MODLARI[m];
                  return (
                    <Pressable
                      key={m}
                      testID={`rehber-lfa-mod-${m}`}
                      accessibilityRole="button"
                      accessibilityState={{ selected: secili }}
                      onPress={() => {
                        his('secim');
                        setAcik(false);
                        lfaModunaGit(m, simdiki, navigation);
                      }}
                      style={({ pressed }) => [
                        stil.satir,
                        {
                          // X127-3: mod satırı gömük zemin (iOS `LFAPairSelectCard` `rdlCukur(0.4 / 0.2)`).
                          backgroundColor: t.renk.cukur(secili ? 0.4 : 0.2),
                          borderColor: renk('brandCyan', t, secili ? 0.4 : 0),
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      <IkonHalkasi t={t} ikon={d.ikon} />
                      <View style={[O.esnek, O.bosluk2]}>
                        <Text style={[inter(14, 'bold'), { color: secili ? renk('brandCyan', t) : t.renk.metin }]}>{d.baslik}</Text>
                        <Text style={[inter(12, 'medium'), { color: soluk }]}>{metin(d.alt)}</Text>
                      </View>
                      {secili ? <RehberIkon ad="checkmark" boy={14} renk={renk('brandCyan', t)} /> : null}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </Modal>
    </>
  );
};

const stil = StyleSheet.create({
  halka: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  kart: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginHorizontal: 16, marginTop: 12 },
  secimBasligi: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  gruplar: { gap: 8, paddingHorizontal: 16 },
  grup: { paddingTop: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
});
