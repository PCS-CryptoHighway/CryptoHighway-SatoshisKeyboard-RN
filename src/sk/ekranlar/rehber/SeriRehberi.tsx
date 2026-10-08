/**
 * Streak rehberi — iOS `StreakTutorialSheet` (A-23). "Kısa, öz, faydalı."
 *
 * Madde işaretinin TÜRÜ bildirilir, karakterden tahmin edilmez (iOS `Marker`):
 * `•` `→` `=` `◦` düz tipografik glif (mono 11) · `gearshape` / `⚠` / `sparkle`
 * sembol (10 pt, aynı 14 pt yuva). Çerçeve satırları `SERI_ESIKLERI`nden türetilir.
 * iOS bu sayfayı kapatma tuşsuz açar (aşağı sürükle); Android'de geri hareketi kapatır.
 */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema, type Tema } from '../../tema';
import { SERI, type Isaret } from './icerik';
import { buyuk, metin } from './dil';
import { renk, metinA } from './renk';
import { RehberIkon } from './ikon';
import { O, inter, mono } from './bilesenler';

const IsaretGorunumu: React.FC<{ t: Tema; i: Isaret }> = ({ t, i }) => (
  <View style={stil.isaret}>
    {'sembol' in i ? (
      <RehberIkon ad={i.sembol} boy={10} renk={renk('brandCyan', t, 0.7)} />
    ) : (
      <Text style={[mono(11, 700), { color: renk('brandCyan', t, 0.7) }]}>{i.glif}</Text>
    )}
  </View>
);

export const SeriRehberi: React.FC<{ kapat: () => void }> = () => {
  const t = useTema();
  return (
    <ScrollView testID="rehber-seri" style={[O.esnek, { backgroundColor: t.renk.derinlik }]} contentContainerStyle={stil.govde}>
      <View style={stil.ust}>
        <View style={[O.satir, O.bosluk8]}>
          <View style={[stil.nokta, { backgroundColor: renk('brandCyan', t) }]} />
          <Text style={[t.yazi.bolum, O.donusumYok, { color: renk('brandCyan', t) }]}>{buyuk(metin(SERI.ust))}</Text>
        </View>
        <Text style={[inter(20, 'black'), { color: t.renk.metin }]}>{metin(SERI.baslik)}</Text>
        <Text style={[inter(13, 'regular'), stil.alt, { color: t.renk.soluk }]}>{metin(SERI.alt)}</Text>
      </View>
      {SERI.bolumler.map(b => (
        <View key={b.baslik.a} style={O.bosluk8}>
          {/* `.bolum` yerele duyarlı büyütür (iOS 15 sahadaki "I/İ" hatasının kuralı). */}
          <Text style={[t.yazi.bolum, O.donusumYok, { color: t.renk.soluk }]}>{buyuk(metin(b.baslik))}</Text>
          <View style={[stil.kart, { backgroundColor: renk('beyaz', t, 0.02), borderColor: renk('colorTextDark', t, 0.08) }]}>
            {b.maddeler.map(([isaret, a]) => (
              <View key={a.a} style={[O.satirUst, O.bosluk8]}>
                <IsaretGorunumu t={t} i={isaret} />
                <Text style={[inter(12, 'regular'), stil.madde, { color: metinA(t, 0.85) }]}>{metin(a)}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <View style={stil.son} />
    </ScrollView>
  );
};

const stil = StyleSheet.create({
  govde: { gap: 24, paddingHorizontal: 24, paddingTop: 8 },
  ust: { gap: 8, paddingTop: 12 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  /** iOS `.lineSpacing(3)`: satır yüksekliği = punto × 1,2 + 3. */
  alt: { lineHeight: 13 * 1.2 + 3, paddingTop: 2 },
  isaret: { width: 14, paddingTop: 2 },
  kart: { gap: 8, padding: 12, borderRadius: 12, borderWidth: 0.5 },
  madde: { lineHeight: 12 * 1.2 + 3, flex: 1 },
  son: { height: 40 },
});
