/**
 * Quantum Forge rehberi — iOS `ForgeTutorialView` (A-23).
 * Sıra oyuncunun yaşadığı sıra: KAPI → maliyet → oran → yol → kayıp → şeffaflık → çıkış.
 */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema } from '../../tema';
import { FORGE } from './icerik';
import { metin } from './dil';
import { Atmosfer, BolumBasligi, CerceveliDugme, Kahraman, O, RehberBasligi, SatirKarti, inter } from './bilesenler';

export const ForgeRehberi: React.FC<{ kapat: () => void }> = ({ kapat }) => {
  const t = useTema();
  return (
    <View testID="rehber-forge" style={O.esnek}>
      <Atmosfer t={t} />
      <RehberBasligi t={t} baslik={FORGE.baslik} kapat={kapat} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={O.govde20}>
        <Kahraman t={t} {...FORGE.kahraman} bosluk={12} yatay={24} />
        {FORGE.bolumler.map(b => (
          <View key={b.baslik.a} style={O.bolum}>
            <BolumBasligi t={t} baslik={b.baslik} alt={b.alt} baslikPunto={16} altPunto={12} dikey={2} />
            {b.satirlar.map((s, i) => (
              <SatirKarti key={i} t={t} satir={s} cap={40} ikonBoy={16} aciklamaPunto={12} aciklamaAlfa={0.6} dikey={2} />
            ))}
          </View>
        ))}
        {/* K-D — sayfanın arkasında Forge açık; çıkış onu ADIYLA anar. */}
        <View style={stil.kapanis}>
          <Text style={[inter(12, 'medium'), O.ortaYazi, { color: t.renk.soluk }]}>{metin(FORGE.kapanis.satir)}</Text>
          <CerceveliDugme t={t} yazi={FORGE.kapanis.dugme} bas={kapat} testID="rehber-forge-don" />
        </View>
      </ScrollView>
    </View>
  );
};

const stil = StyleSheet.create({
  kapanis: { gap: 8, paddingTop: 8, paddingHorizontal: 16 },
});
