/**
 * Piyasa ekranlarının çerçevesi (A-25; iOS `SKPiyasaBaslik` + kökün `ScrollView`i).
 *
 *   · İTİLEN (çekmece satırı / ray çipi bugün): geri tuşu + ekranın kendi
 *     başlığı (iOS `pageTitle`), `SkBosKokEkrani` ile aynı başlık çubuğu.
 *   · DÜNYA İÇİNDE (`dunya` verilirse; iOS `SKRayKoku`): başlığı SK üst
 *     çubuğu/ray taşır, burada başlık yok; kaydırma o dünyanın kanalına
 *     bağlanır (üst cam içerikle kayar, kapsül küçülür).
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { useTema } from '../tema';
import { useSkKaydirma } from '../kabuk/kaydirma';
import type { SkDunyaAdi } from '../kabuk/sozlesme';
import { piyasaT } from './metin';
import { PYazi } from './parcalar';

type Props = {
  testID: string;
  baslik: string;
  dilAnahtari: string;
  dunya?: SkDunyaAdi;
  altPay?: number;
  children: React.ReactNode;
};

export const EkranCercevesi: React.FC<Props> = ({ testID, baslik, dilAnahtari, dunya, altPay = 0, children }) => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const kaydirma = useSkKaydirma(dunya ?? 'terminal');
  const itilen = !dunya;
  return (
    <View testID={testID} style={[stiller.ekran, { backgroundColor: t.renk.zemin }, itilen ? { paddingTop: insets.top } : null]}>
      {itilen ? (
        <View style={[stiller.baslikCubugu, { borderBottomColor: t.renk.cizgi }]}>
          <Pressable
            testID={`${testID}-geri`}
            accessibilityRole="button"
            accessibilityLabel={i18next.t('tradeCards.goBack')}
            hitSlop={8}
            onPress={() => {
              // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
              navigation.goBack();
            }}
            style={stiller.geri}
          >
            <PYazi rol="bolum" renk={t.renk.metin}>
              ‹
            </PYazi>
          </Pressable>
          <PYazi testID={`${testID}-baslik`} rol="bolum" renk={t.renk.metin} style={stiller.baslik}>
            {piyasaT(dilAnahtari, baslik)}
          </PYazi>
        </View>
      ) : null}
      <ScrollView
        {...(dunya ? kaydirma : null)}
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: t.renk.zemin }}
        contentContainerStyle={[stiller.govde, { paddingBottom: 12 + altPay }]}
      >
        {children}
      </ScrollView>
    </View>
  );
};

const stiller = StyleSheet.create({
  ekran: { flex: 1 },
  baslikCubugu: { height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { width: 32, height: 44, justifyContent: 'center' },
  baslik: { flex: 1 },
  govde: { padding: 12, gap: 12 },
});
