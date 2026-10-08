/**
 * Streak eğitim sayfası (A-18; iOS `View/Main/Streak/StreakTutorialSheet.swift`).
 * Hub başlığındaki ⓘ açar. Sekiz bölüm, metinler `streak.tut.*`; frames
 * bölümü kanonik merdivenden (`SERI_ESIKLERI`) türer — eşik burada YAZILMAZ.
 */
import React from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../tema';
import { t } from './dil';
import { IlerlemeIkon } from './ikon';
import { SERI_ESIKLERI } from './kurallar';
import { Yazi, alfa, hex, inter, mono } from './ortak';

type Isaret = { glif: string } | { metin: string };
type Bolum = { baslik: string; maddeler: Array<[Isaret, string]> };

const N = (k: string): [Isaret, string] => [{ metin: '•' }, k];
const OK = (k: string): [Isaret, string] => [{ metin: '→' }, k];
const ES = (k: string): [Isaret, string] => [{ metin: '=' }, k];
const G = (glif: string, k: string): [Isaret, string] => [{ glif }, k];

export const EGITIM_BOLUMLERI: readonly Bolum[] = [
  { baslik: 'streak.tut.sec.streak', maddeler: [N('streak.tut.streak.1'), N('streak.tut.streak.2'), N('streak.tut.streak.3'), N('streak.tut.streak.4')] },
  { baslik: 'streak.tut.sec.chains', maddeler: [N('streak.tut.chains.1'), N('streak.tut.chains.2'), N('streak.tut.chains.3'), N('streak.tut.chains.4')] },
  {
    baslik: 'streak.tut.sec.drop',
    maddeler: [OK('streak.tut.drop.1'), ES('streak.tut.drop.2'), ES('streak.tut.drop.3'), ES('streak.tut.drop.4'), G('gearshape', 'streak.tut.drop.5')],
  },
  {
    baslik: 'streak.tut.sec.daily',
    maddeler: [OK('streak.tut.daily.1'), ES('streak.tut.daily.2'), ES('streak.tut.daily.3'), ES('streak.tut.daily.4'), G('gearshape', 'streak.tut.daily.5')],
  },
  { baslik: 'streak.tut.sec.effort', maddeler: [N('streak.tut.effort.1'), N('streak.tut.effort.2'), N('streak.tut.effort.3')] },
  { baslik: 'streak.tut.sec.frames', maddeler: SERI_ESIKLERI.map(g => [{ metin: '◦' }, `streak.tut.frames.day.${g}`] as [Isaret, string]) },
  {
    baslik: 'streak.tut.sec.anticheat',
    maddeler: [
      G('exclamationmark.triangle.fill', 'streak.tut.anticheat.1'),
      G('exclamationmark.triangle.fill', 'streak.tut.anticheat.2'),
      G('gearshape', 'streak.tut.anticheat.3'),
    ],
  },
  { baslik: 'streak.tut.sec.tips', maddeler: [G('sparkle', 'streak.tut.tips.1'), G('sparkle', 'streak.tut.tips.2'), G('sparkle', 'streak.tut.tips.3')] },
];

export const StreakEgitimSayfasi: React.FC<{ acik: boolean; kapat: () => void }> = ({ acik, kapat }) => {
  const tema = useTema();
  const insets = useSafeAreaInsets();
  const vurgu = hex(tema, 'vurgu');
  return (
    <Modal visible={acik} animationType="slide" onRequestClose={kapat}>
      <ScrollView
        testID="streak-egitim"
        style={{ backgroundColor: tema.renk.derinlik }}
        contentContainerStyle={[stiller.govde, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }]}
      >
        <View style={stiller.baslikBlogu}>
          <View style={stiller.satir}>
            <View style={[stiller.nokta, { backgroundColor: vurgu }]} />
            <Yazi rol="bolum" renk={vurgu}>{t('streak.tut.eyebrow')}</Yazi>
          </View>
          <Text style={[inter(20, 'black'), { color: tema.renk.metin }]}>{t('streak.tut.title')}</Text>
          <Text style={[inter(13, 'regular'), stiller.lineHeight19, { color: tema.renk.soluk }]}>{t('streak.tut.sub')}</Text>
        </View>
        {EGITIM_BOLUMLERI.map(b => (
          <View key={b.baslik} style={stiller.bolum}>
            <Yazi rol="bolum" renk={tema.renk.soluk}>{t(b.baslik)}</Yazi>
            <View style={[stiller.kutu, { backgroundColor: alfa('#FFFFFF', 0.02), borderColor: alfa(hex(tema, 'metin'), 0.08) }]}>
              {b.maddeler.map(([isaret, anahtar]) => (
                <View key={anahtar} style={stiller.madde}>
                  <View style={stiller.isaret}>
                    {'glif' in isaret ? (
                      <IlerlemeIkon ad={isaret.glif} boy={10} renk={alfa(vurgu, 0.7)} />
                    ) : (
                      <Text style={[mono(11, '700'), { color: alfa(vurgu, 0.7) }]}>{isaret.metin}</Text>
                    )}
                  </View>
                  <Text style={[inter(12, 'regular'), stiller.maddeMetni, { color: alfa(hex(tema, 'metin'), 0.85) }]}>{t(anahtar)}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </Modal>
  );
};

const stiller = StyleSheet.create({
  govde: { paddingHorizontal: 24, gap: 24 },
  baslikBlogu: { gap: 8, paddingTop: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  bolum: { gap: 8 },
  kutu: { padding: 12, gap: 8, borderRadius: 12, borderWidth: 0.5 },
  madde: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  isaret: { width: 14, paddingTop: 2 },
  maddeMetni: { flex: 1, lineHeight: 18 },
  lineHeight19: { lineHeight: 19 },
});
