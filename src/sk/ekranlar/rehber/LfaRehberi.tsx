/**
 * LFA el kitabı — iOS `LFATutorialView` (A-23).
 *
 * Üstte LFA evreninin dört sayfası (dokun → rehber kapanır → 0,3 sn sonra o yol;
 * iOS Sidebar deseni), Combo Merdiveni (on basamak), dokuz bölüm ve oyuna köprü.
 *
 * COMBO MERDİVENİ SİCİLİ: iOS ulaşılan basamağı `lfaPeakCombo`dan (cihaz-yerel
 * yüksek-su işareti; yazarları LFA oyun ekranları) okur. RN LFA'sında o yazar
 * YOK (ölçüldü: `lfaPeakCombo`/`peakCombo` 0 isabet) → `zirveKombo` verilmezse 0:
 * iOS'un ZeroLaw hâli — hiçbir satır işaretli değil, sıfır glifi yok. Uydurma
 * zirve basılmaz. Yazar Android'e gelince değer buraya prop olarak akar.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema, type Tema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { KOMBO_BASAMAKLARI, LFA, basamakEtiketi, komboBasamagi, type LfaSayfasi } from './icerik';
import { buyuk, metin } from './dil';
import { renk } from './renk';
import { RehberIkon } from './ikon';
import { Atmosfer, BolumBasligi, O, RehberBasligi, SatirKarti, aralik, inter, mono } from './bilesenler';

/** iOS `pageTile` — dismiss animasyonu bitsin, sonra push (0,3 sn). */
export const SAYFA_GECIKMESI_MS = 300;

const SayfaKarosu: React.FC<{ t: Tema; s: LfaSayfasi; bas: () => void }> = ({ t, s, bas }) => {
  const vurgu = renk(s.renk, t);
  // iOS: Pro temasında derin lacivert gradyan, ötekilerde düz kart.
  const zemin = t.ad === 'pro' ? [renk('deepNavy', t), renk('bgDeepEnd', t)] : [t.renk.kart, t.renk.kart];
  return (
    <Pressable testID={`rehber-lfa-sayfa-${s.yol}`} accessibilityRole="button" onPress={bas} style={O.esnek}>
      <LinearGradient
        colors={zemin}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={[stil.karo, { borderColor: renk(s.renk, t, 0.22) }]}
      >
        <View style={[stil.karoHalka, { borderColor: renk(s.renk, t, 0.35) }]}>
          <RehberIkon ad={s.ikon} boy={16} renk={vurgu} />
        </View>
        <View style={O.bosluk2}>
          <Text numberOfLines={1} style={[inter(13, 'bold'), { color: t.renk.metin }]}>{metin(s.baslik)}</Text>
          <Text numberOfLines={2} style={[inter(10, 'medium'), { color: t.renk.soluk }]}>{metin(s.alt)}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
};

/** iOS `comboLadderSection` — on basamak; ulaşılan ve altı ✓, zirvede çip. */
export const KomboMerdiveni: React.FC<{ t: Tema; zirveKombo: number }> = ({ t, zirveKombo }) => {
  const ulasilan = komboBasamagi(zirveKombo);
  return (
    <View testID="rehber-lfa-merdiven" style={O.bolum}>
      <BolumBasligi t={t} baslik={LFA.merdivenBasligi} alt={LFA.merdivenAlt} baslikPunto={20} altPunto={13} dikey={4} />
      <View style={O.bosluk4}>
        {KOMBO_BASAMAKLARI.map((k, i) => {
          const b = i + 1;
          const tirmanildi = b <= ulasilan;
          const parilti = renk(k.parilti, t);
          return (
            <View
              key={k.etiket}
              testID={`rehber-basamak-${b}`}
              style={[stil.basamak, { backgroundColor: tirmanildi ? renk(k.parilti, t, 0.14) : t.renk.kart }]}
            >
              <Text style={[mono(9, 900), stil.basamakNo, { color: t.renk.soluk }]}>{basamakEtiketi(b)}</Text>
              <Text style={[t.yazi.bolum, O.donusumYok, { color: renk(k.parilti, t, 0.9) }]}>{k.etiket}</Text>
              {b === ulasilan ? (
                <View testID="rehber-zirve" style={[stil.zirve, { backgroundColor: parilti }]}>
                  <Text style={[t.yazi.satir, O.donusumYok, { color: renk('inkOnGold', t) }]}>{buyuk(metin(LFA.zirveCipi))}</Text>
                </View>
              ) : null}
              <View style={O.esnek} />
              <Text style={[mono(9, 700), { color: t.renk.soluk }]}>{k.aralik}</Text>
              {/* ✓ sütunu sabit genişlik: aralık sütununun hizası bozulmaz. */}
              <View style={stil.tik}>
                {tirmanildi ? <RehberIkon ad="checkmark" boy={9} renk={parilti} /> : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export const LfaRehberi: React.FC<{ kapat: () => void; zirveKombo?: number }> = ({ kapat, zirveKombo = 0 }) => {
  const t = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const sayfayaGit = (s: LfaSayfasi) => {
    his();
    kapat();
    setTimeout(() => yolYurut(s.yol, navigation), SAYFA_GECIKMESI_MS);
  };
  return (
    <View testID="rehber-lfa" style={O.esnek}>
      <Atmosfer t={t} />
      <RehberBasligi t={t} baslik={LFA.baslik} kapat={kapat} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={stil.govde}>
        <View style={O.bolum}>
          <Text style={[t.yazi.bolum, O.donusumYok, { color: renk('brandCyan', t) }]}>{buyuk(metin(LFA.evrenBasligi))}</Text>
          {[0, 2].map(i => (
            <View key={i} style={stil.karoSatiri}>
              <SayfaKarosu t={t} s={LFA.sayfalar[i]} bas={() => sayfayaGit(LFA.sayfalar[i])} />
              <SayfaKarosu t={t} s={LFA.sayfalar[i + 1]} bas={() => sayfayaGit(LFA.sayfalar[i + 1])} />
            </View>
          ))}
        </View>
        <KomboMerdiveni t={t} zirveKombo={zirveKombo} />
        {LFA.bolumler.map(b => (
          <View key={b.baslik.a} style={O.bolum}>
            <BolumBasligi t={t} baslik={b.baslik} alt={b.alt} baslikPunto={20} altPunto={13} dikey={4} />
            {b.satirlar.map((s, i) => (
              <SatirKarti key={i} t={t} satir={s} cap={44} ikonBoy={20} aciklamaPunto={13} aciklamaAlfa={0.65} dikey={4} />
            ))}
          </View>
        ))}
        {/* ADIM-6 [39] — oyuna köprü: YALNIZ kapatır (LFA yüzeyinin üstünde açılır). */}
        <Pressable
          testID="rehber-lfa-antrenman"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            kapat();
          }}
          style={({ pressed }) => [stil.antrenman, { backgroundColor: renk('brandCyan', t), opacity: pressed ? 0.85 : 1 }]}
        >
          <RehberIkon ad="scope" boy={13} renk={t.renk.vurguUstu} />
          <Text style={[mono(13, 900), aralik(2), { color: t.renk.vurguUstu }]}>{metin(LFA.antrenman)}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};

const stil = StyleSheet.create({
  govde: { gap: 24, paddingTop: 8, paddingBottom: 40 },
  karoSatiri: { flexDirection: 'row', gap: 8 },
  basamakNo: { width: 34 },
  tik: { width: 12, alignItems: 'center' },
  karo: { gap: 8, padding: 12, borderRadius: 12, borderWidth: 0.5, flex: 1 },
  karoHalka: { width: 38, height: 38, borderRadius: 19, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  basamak: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  zirve: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999 },
  antrenman: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
