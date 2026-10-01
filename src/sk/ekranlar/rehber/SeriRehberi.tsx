/**
 * Streak rehberi — iOS `StreakTutorialSheet` (A-23). "Kısa, öz, faydalı."
 *
 * Madde işaretinin TÜRÜ bildirilir, karakterden tahmin edilmez (iOS `Marker`):
 * `•` `→` `=` `◦` düz tipografik glif (mono 11) · `gearshape` / `⚠` / `sparkle`
 * sembol (10 pt, aynı 14 pt yuva). Çerçeve satırları `SERI_ESIKLERI`nden türetilir.
 * iOS bu sayfayı kapatma tuşsuz açar (aşağı sürükle); Android'de geri hareketi kapatır.
 */
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTema, type Tema } from '../../tema';
import { SERI, type Isaret } from './icerik';
import { buyuk, metin } from './dil';
import { renk, metinA } from './renk';
import { RehberIkon } from './ikon';
import { inter, mono } from './bilesenler';

const IsaretGorunumu: React.FC<{ t: Tema; i: Isaret }> = ({ t, i }) => (
  <View style={{ width: 14, paddingTop: 2 }}>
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
    <ScrollView testID="rehber-seri" style={{ flex: 1, backgroundColor: t.renk.derinlik }} contentContainerStyle={{ gap: 24, paddingHorizontal: 24, paddingTop: 8 }}>
      <View style={{ gap: 8, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: renk('brandCyan', t) }} />
          <Text style={[t.yazi.bolum, { textTransform: 'none', color: renk('brandCyan', t) }]}>{buyuk(metin(SERI.ust))}</Text>
        </View>
        <Text style={[inter(20, 'black'), { color: t.renk.metin }]}>{metin(SERI.baslik)}</Text>
        <Text style={[inter(13, 'regular'), { color: t.renk.soluk, lineHeight: 13 * 1.2 + 3, paddingTop: 2 }]}>{metin(SERI.alt)}</Text>
      </View>
      {SERI.bolumler.map(b => (
        <View key={b.baslik.a} style={{ gap: 8 }}>
          {/* `.bolum` yerele duyarlı büyütür (iOS 15 sahadaki "I/İ" hatasının kuralı). */}
          <Text style={[t.yazi.bolum, { textTransform: 'none', color: t.renk.soluk }]}>{buyuk(metin(b.baslik))}</Text>
          <View
            style={{
              gap: 8,
              padding: 12,
              borderRadius: 12,
              backgroundColor: renk('beyaz', t, 0.02),
              borderWidth: 0.5,
              borderColor: renk('colorTextDark', t, 0.08),
            }}
          >
            {b.maddeler.map(([isaret, a]) => (
              <View key={a.a} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <IsaretGorunumu t={t} i={isaret} />
                <Text style={[inter(12, 'regular'), { color: metinA(t, 0.85), lineHeight: 12 * 1.2 + 3, flex: 1 }]}>{metin(a)}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};
