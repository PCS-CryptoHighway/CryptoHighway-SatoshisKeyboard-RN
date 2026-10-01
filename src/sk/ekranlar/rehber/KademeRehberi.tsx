/**
 * Eşya kademesi rehberi — iOS `TierSystemTutorialView` (A-23).
 * Standard → Paragon → Ancient → Primal Ancient; beş kural (beşincisi RefineMaster kapısı).
 * `forgeuAc` verilmezse "Forge'u aç" düğmesi HİÇ çizilmez (Ç10: gitmeyen düğme olmaz) —
 * Hub vermez, iOS'taki gibi.
 */
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTema } from '../../tema';
import { KADEME, type KademeOrnegi } from './icerik';
import { metin } from './dil';
import { renk, metinA } from './renk';
import { RehberIkon } from './ikon';
import { Atmosfer, CerceveliDugme, Kahraman, RehberBasligi, aralik, inter } from './bilesenler';
import type { Tema } from '../../tema';

const KademeKarti: React.FC<{ t: Tema; k: KademeOrnegi }> = ({ t, k }) => {
  const c = renk(k.renk, t);
  return (
    <View
      style={{
        gap: 8,
        padding: 12,
        borderRadius: 12,
        backgroundColor: renk(k.zemin, t, 0.4),
        borderWidth: 1,
        borderColor: renk(k.renk, t, 0.25),
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 8,
            backgroundColor: renk(k.renk, t, 0.18),
            borderWidth: 2,
            borderColor: c,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={[inter(20, 'black'), { color: c }]}>{k.ad.slice(0, 1)}</Text>
        </View>
        <View style={{ gap: 2, flex: 1 }}>
          <Text style={[inter(16, 'bold'), { color: c }]}>{k.ad}</Text>
          <Text style={[inter(11, 'semibold'), aralik(0.5), { color: t.renk.soluk }]}>{metin(k.aralik)}</Text>
        </View>
      </View>
      <Text style={[inter(12, 'regular'), { color: metinA(t, 0.7) }]}>{metin(k.aciklama)}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <RehberIkon ad="arrow.right.circle.fill" boy={11} renk={renk(k.renk, t, 0.7)} />
        <Text style={[inter(11, 'medium'), { color: t.renk.soluk, flex: 1 }]}>{metin(k.ornek)}</Text>
      </View>
    </View>
  );
};

export const KademeRehberi: React.FC<{ kapat: () => void; forgeuAc?: () => void }> = ({ kapat, forgeuAc }) => {
  const t = useTema();
  const ustBaslik = [inter(10, 'bold'), aralik(1.5), { color: t.renk.solukIkincil }];
  return (
    <View testID="rehber-kademe" style={{ flex: 1 }}>
      <Atmosfer t={t} />
      <RehberBasligi t={t} baslik={KADEME.baslik} kapat={kapat} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 20, paddingBottom: 40 }}>
        <Kahraman t={t} {...KADEME.kahraman} bosluk={8} yatay={24} />
        <View style={{ gap: 12 }}>
          <Text style={[...ustBaslik, { paddingHorizontal: 16 }]}>{metin(KADEME.merdivenBasligi)}</Text>
          {KADEME.kademeler.map(k => (
            <View key={k.ad} style={{ paddingHorizontal: 16 }}>
              <KademeKarti t={t} k={k} />
            </View>
          ))}
        </View>
        <View style={{ gap: 12, paddingHorizontal: 16 }}>
          <Text style={ustBaslik}>{metin(KADEME.kurallarBasligi)}</Text>
          {KADEME.kurallar.map(k => (
            <View key={metin(k.baslik)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12, borderRadius: 12, backgroundColor: t.renk.kart }}>
              <View style={{ width: 28, paddingTop: 2, alignItems: 'center' }}>
                <RehberIkon ad={k.ikon} boy={16} renk={renk(k.renk, t)} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[inter(13, 'bold'), { color: t.renk.metin }]}>{metin(k.baslik)}</Text>
                <Text style={[inter(11, 'regular'), { color: metinA(t, 0.6) }]}>{metin(k.aciklama)}</Text>
              </View>
            </View>
          ))}
          {/* K-D — kapanış satırı: merdivenin tırmanıldığı yer adıyla anılır. */}
          <Text style={[inter(12, 'medium'), { color: t.renk.soluk, textAlign: 'center', paddingTop: 6 }]}>{metin(KADEME.kapanisSatiri)}</Text>
          {forgeuAc ? (
            <View style={{ paddingTop: 8 }}>
              <CerceveliDugme t={t} yazi={KADEME.forgeuAc} bas={forgeuAc} tamGenislik testID="rehber-kademe-forge" />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
};
