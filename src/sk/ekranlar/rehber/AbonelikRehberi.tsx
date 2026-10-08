/**
 * Abonelik kademeleri rehberi — iOS `SubscriptionTutorialView` (A-23).
 * Basic / Premium / Pro / Ultimate: ilk verilenler + aylık yenileme + not.
 * P1X ASLA verilmez (uyum bandı) — yalnız Gold + parşömen + eşya.
 * Metin her çizimde dil tablosundan okunur (iOS DİL 2026-08-16: sabit dizi bayatlamaz).
 */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema, type Tema } from '../../tema';
import { ABONELIK, type AbonelikKademesi } from './icerik';
import { metin, type Anahtar } from './dil';
import { renk, metinA } from './renk';
import { RehberIkon } from './ikon';
import { Atmosfer, Kahraman, O, RehberBasligi, aralik, inter } from './bilesenler';

const VerilenBlok: React.FC<{ t: Tema; etiket: Anahtar; satirlar: Anahtar[] }> = ({ t, etiket, satirlar }) => (
  <View style={stil.blok}>
    <Text style={[inter(9, 'black'), aralik(1), { color: t.renk.soluk }]}>{metin(etiket)}</Text>
    {satirlar.map(s => (
      <View key={s.a} style={[O.satirUst, stil.madde]}>
        <View style={O.ustBosluk2}>
          <RehberIkon ad="checkmark.circle.fill" boy={11} renk={t.renk.solukIkincil} />
        </View>
        <Text style={[inter(12, 'medium'), O.esnek, { color: metinA(t, 0.85) }]}>{metin(s)}</Text>
      </View>
    ))}
  </View>
);

const KademeKarti: React.FC<{ t: Tema; k: AbonelikKademesi }> = ({ t, k }) => {
  const c = renk(k.renk, t);
  return (
    <View style={[stil.kademe, { backgroundColor: renk(k.renk, t, 0.06), borderColor: renk(k.renk, t, 0.25) }]}>
      <View style={[O.satir, O.bosluk8]}>
        <View style={[stil.harf, { backgroundColor: renk(k.renk, t, 0.2) }]}>
          <Text style={[inter(16, 'black'), { color: c }]}>{k.ad.slice(0, 1)}</Text>
        </View>
        <View style={[O.esnek, O.bosluk2]}>
          <Text style={[inter(16, 'bold'), { color: c }]}>{k.ad}</Text>
          <Text style={[inter(11, 'medium'), { color: metinA(t, 0.6) }]}>{metin(k.slogan)}</Text>
        </View>
      </View>
      <VerilenBlok t={t} etiket={ABONELIK.ilkBlok} satirlar={k.ilk} />
      <VerilenBlok t={t} etiket={ABONELIK.aylikBlok} satirlar={k.aylik} />
      <Text style={[inter(11, 'regular'), stil.not, { color: t.renk.soluk }]}>{metin(k.not)}</Text>
    </View>
  );
};

export const AbonelikRehberi: React.FC<{ kapat: () => void }> = ({ kapat }) => {
  const t = useTema();
  return (
    <View testID="rehber-abonelik" style={O.esnek}>
      <Atmosfer t={t} />
      <RehberBasligi t={t} baslik={ABONELIK.baslik} kapat={kapat} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={stil.govde}>
        <Kahraman t={t} {...ABONELIK.kahraman} bosluk={8} yatay={20} />
        <View style={[stil.uyum, { backgroundColor: renk('brandCyan', t, 0.08), borderColor: renk('brandCyan', t, 0.3) }]}>
          <RehberIkon ad="checkmark.shield.fill" boy={16} renk={renk('brandCyan', t)} />
          <View style={[O.esnek, O.bosluk2]}>
            <Text style={[inter(13, 'bold'), { color: t.renk.metin }]}>{metin(ABONELIK.uyum.baslik)}</Text>
            <Text style={[inter(11, 'regular'), { color: metinA(t, 0.6) }]}>{metin(ABONELIK.uyum.govde)}</Text>
          </View>
        </View>
        {ABONELIK.kademeler.map(k => (
          <View key={k.ad} style={O.yatay16}>
            <KademeKarti t={t} k={k} />
          </View>
        ))}
        <View style={[stil.fatura, { backgroundColor: t.renk.kart }]}>
          <Text style={[inter(10, 'bold'), aralik(1.5), { color: t.renk.solukIkincil }]}>{metin(ABONELIK.fatura.baslik)}</Text>
          <Text style={[inter(12, 'regular'), { color: metinA(t, 0.6) }]}>{metin(ABONELIK.fatura.govde)}</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const stil = StyleSheet.create({
  govde: { gap: 20, paddingTop: 8, paddingBottom: 40 },
  blok: { gap: 4, paddingVertical: 6 },
  madde: { gap: 6 },
  kademe: { gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  harf: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  not: { paddingTop: 4 },
  uyum: { marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  fatura: { marginHorizontal: 16, gap: 6, padding: 12, borderRadius: 12 },
});
