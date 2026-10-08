/**
 * Rehber merkezi — iOS `TutorialHubView` (A-23; SKYol `tutorials`: Lessons ·
 * Pro › TUTORIALS). Her oyun sisteminin rehberi tek yerde, tek dokunuşla.
 *
 * Rehberler iOS'taki gibi SAYFA (sheet) olarak açılır: RN `Modal`
 * (iOS'ta pageSheet; Android'de tam ekran, geri hareketi kapatır).
 *
 * İtilen ekran olarak başlık çubuğu taşır (geri + `chrome.tutorials`) —
 * kabuğun itilen boş kökünün (`SkBosKokEkrani`) çubuğuyla aynı rol. iOS bu
 * yolu dünya İÇİNDE açar (`SKRayKoku`); RN'de gerçek CH ekranları bugün
 * itiliyor, dünya içine alma A-12'nin işi (kabuk2 DURUM notu).
 */
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { OLCU, useTema } from '../../tema';
import { SkYazi } from '../../kabuk/SkYazi';
import { his } from '../../kabuk/his';
import { HUB, type RehberHedefi } from './icerik';
import { buyuk, metin } from './dil';
import { RehberIkon } from './ikon';
import { Atmosfer, IkonDaire, O, inter } from './bilesenler';
import { LfaModBasligi } from './LfaModBasligi';
import { LfaRehberi } from './LfaRehberi';
import { SeriRehberi } from './SeriRehberi';
import { ForgeRehberi } from './ForgeRehberi';
import { KademeRehberi } from './KademeRehberi';
import { AbonelikRehberi } from './AbonelikRehberi';

/** iOS `destinationView(for:)` — Tier rehberi Hub'dan `onOpenForge: nil` ile açılır. */
const RehberSayfasi: React.FC<{ hedef: RehberHedefi; kapat: () => void }> = ({ hedef, kapat }) => {
  switch (hedef) {
    case 'lfa':
      return <LfaRehberi kapat={kapat} />;
    case 'streak':
      return <SeriRehberi kapat={kapat} />;
    case 'forge':
      return <ForgeRehberi kapat={kapat} />;
    case 'tier':
      return <KademeRehberi kapat={kapat} />;
    case 'subscription':
      return <AbonelikRehberi kapat={kapat} />;
  }
};

export const RehberHub: React.FC = () => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [secili, setSecili] = useState<RehberHedefi | null>(null);
  const kapat = () => setSecili(null);
  return (
    <View testID="rehber-hub" style={[O.esnek, { paddingTop: insets.top }]}>
      <Atmosfer t={t} />
      {/* Kabuğun itilen ekran çubuğu (`SkBosKokEkrani`) ile AYNI rol: geri + bölüm yazısıyla ad. */}
      <View style={[stil.cubuk, { borderBottomColor: t.renk.cizgi }]}>
        <Pressable
          testID="rehber-hub-geri"
          accessibilityRole="button"
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={stil.geri}
        >
          <SkYazi rol="bolum" renk={t.renk.metin}>‹</SkYazi>
        </Pressable>
        <SkYazi rol="bolum" renk={t.renk.metin} tekSatir style={[O.esnek, O.donusumYok]}>
          {buyuk(metin(HUB.navBaslik))}
        </SkYazi>
      </View>
      {/* LFA sayfaları arası yapışkan kart (2026-05-04). */}
      <LfaModBasligi simdiki="information" />
      <Text style={[inter(20, 'bold'), stil.baslik, { color: t.renk.metin }]}>{metin(HUB.baslik)}</Text>
      <Text style={[inter(13, 'medium'), stil.alt, { color: t.renk.soluk }]}>{metin(HUB.alt)}</Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={stil.liste}>
        {HUB.girdiler.map(g => (
          <Pressable
            key={g.hedef}
            testID={`rehber-hub-${g.hedef}`}
            accessibilityRole="button"
            onPress={() => {
              his();
              setSecili(g.hedef);
            }}
            style={({ pressed }) => [stil.satir, { backgroundColor: t.renk.kart, opacity: pressed ? 0.85 : 1 }]}
          >
            <IkonDaire t={t} ikon={g.ikon} renkAdi={g.renk} cap={46} boy={20} />
            <View style={[O.esnek, O.bosluk2]}>
              <Text style={[inter(14, 'bold'), { color: t.renk.metin }]}>{metin(g.baslik)}</Text>
              <Text style={[inter(12, 'medium'), { color: t.renk.soluk }]}>{metin(g.alt)}</Text>
            </View>
            <RehberIkon ad="chevron.right" boy={12} renk={t.renk.solukIkincil} />
          </Pressable>
        ))}
      </ScrollView>
      <Modal visible={secili !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={kapat}>
        {secili ? <RehberSayfasi hedef={secili} kapat={kapat} /> : null}
      </Modal>
    </View>
  );
};

const stil = StyleSheet.create({
  cubuk: { height: OLCU.hedef, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { width: OLCU.hedef - 12, height: OLCU.hedef, justifyContent: 'center' },
  baslik: { paddingHorizontal: 16, paddingTop: 8 },
  alt: { paddingHorizontal: 16, paddingTop: 2 },
  liste: { gap: 8, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12 },
});
