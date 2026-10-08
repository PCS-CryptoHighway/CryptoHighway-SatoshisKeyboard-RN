/**
 * Eşya kademesi rehberi — iOS `TierSystemTutorialView` (A-23).
 * Standard → Paragon → Ancient → Primal Ancient; beş kural (beşincisi RefineMaster kapısı).
 * `forgeuAc` verilmezse "Forge'u aç" düğmesi HİÇ çizilmez (Ç10: gitmeyen düğme olmaz) —
 * Hub vermez, iOS'taki gibi.
 */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema, type Tema } from '../../tema';
import { KADEME, type KademeOrnegi } from './icerik';
import { metin } from './dil';
import { renk, metinA } from './renk';
import { RehberIkon } from './ikon';
import { Atmosfer, CerceveliDugme, Kahraman, O, RehberBasligi, aralik, inter } from './bilesenler';

const KademeKarti: React.FC<{ t: Tema; k: KademeOrnegi }> = ({ t, k }) => {
  const c = renk(k.renk, t);
  return (
    <View style={[stil.kademe, { backgroundColor: renk(k.zemin, t, 0.4), borderColor: renk(k.renk, t, 0.25) }]}>
      <View style={[O.satir, O.bosluk8]}>
        <View style={[stil.rozet, { backgroundColor: renk(k.renk, t, 0.18), borderColor: c }]}>
          <Text style={[inter(20, 'black'), { color: c }]}>{k.ad.slice(0, 1)}</Text>
        </View>
        <View style={[O.esnek, O.bosluk2]}>
          <Text style={[inter(16, 'bold'), { color: c }]}>{k.ad}</Text>
          <Text style={[inter(11, 'semibold'), aralik(0.5), { color: t.renk.soluk }]}>{metin(k.aralik)}</Text>
        </View>
      </View>
      <Text style={[inter(12, 'regular'), { color: metinA(t, 0.7) }]}>{metin(k.aciklama)}</Text>
      <View style={[O.satir, stil.ornek]}>
        <RehberIkon ad="arrow.right.circle.fill" boy={11} renk={renk(k.renk, t, 0.7)} />
        <Text style={[inter(11, 'medium'), O.esnek, { color: t.renk.soluk }]}>{metin(k.ornek)}</Text>
      </View>
    </View>
  );
};

export const KademeRehberi: React.FC<{ kapat: () => void; forgeuAc?: () => void }> = ({ kapat, forgeuAc }) => {
  const t = useTema();
  const ustBaslik = [inter(10, 'bold'), aralik(1.5), { color: t.renk.solukIkincil }];
  return (
    <View testID="rehber-kademe" style={O.esnek}>
      <Atmosfer t={t} />
      <RehberBasligi t={t} baslik={KADEME.baslik} kapat={kapat} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={O.govde20}>
        <Kahraman t={t} {...KADEME.kahraman} bosluk={8} yatay={24} />
        <View style={O.bosluk12}>
          <Text style={[...ustBaslik, O.yatay16]}>{metin(KADEME.merdivenBasligi)}</Text>
          {KADEME.kademeler.map(k => (
            <View key={k.ad} style={O.yatay16}>
              <KademeKarti t={t} k={k} />
            </View>
          ))}
        </View>
        <View style={O.bolum}>
          <Text style={ustBaslik}>{metin(KADEME.kurallarBasligi)}</Text>
          {KADEME.kurallar.map(k => (
            <View key={metin(k.baslik)} style={[O.satirUst, O.bosluk12, O.kart12, { backgroundColor: t.renk.kart }]}>
              <View style={stil.kuralIkonu}>
                <RehberIkon ad={k.ikon} boy={16} renk={renk(k.renk, t)} />
              </View>
              <View style={[O.esnek, O.bosluk2]}>
                <Text style={[inter(13, 'bold'), { color: t.renk.metin }]}>{metin(k.baslik)}</Text>
                <Text style={[inter(11, 'regular'), { color: metinA(t, 0.6) }]}>{metin(k.aciklama)}</Text>
              </View>
            </View>
          ))}
          {/* K-D — kapanış satırı: merdivenin tırmanıldığı yer adıyla anılır. */}
          <Text style={[inter(12, 'medium'), O.ortaYazi, stil.kapanis, { color: t.renk.soluk }]}>{metin(KADEME.kapanisSatiri)}</Text>
          {forgeuAc ? (
            <View style={stil.forgeDugmesi}>
              <CerceveliDugme t={t} yazi={KADEME.forgeuAc} bas={forgeuAc} tamGenislik testID="rehber-kademe-forge" />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
};

const stil = StyleSheet.create({
  kademe: { gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  rozet: { width: 48, height: 48, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  ornek: { gap: 6 },
  kuralIkonu: { width: 28, paddingTop: 2, alignItems: 'center' },
  kapanis: { paddingTop: 6 },
  forgeDugmesi: { paddingTop: 8 },
});
