/**
 * SK Activity modül kartları (A-12 · iki katman kuralı, iOS M1-E E2-4).
 *
 * Classic kartı (başlık + iki satırlık açıklama + görsel + sayaç) SK'de
 * `SkYuzeyKarti`ye iner: başlık + ⓘ + rozet · tek satır durum · etiket +
 * değer · görsel (içerik korunur). Açıklama cümlesi yüzeyden kalkar, ⓘ
 * sayfasındadır (`ch.activity.*`, ev Server; katalogda yoksa ⓘ çizilmez).
 * Classic kartları DOKUNULMADAN durur (§9 D8).
 */
import React from 'react';
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { SkYuzeyDegeri, SkYuzeyDurumu, SkYuzeyEtiketi, SkYuzeyKarti } from '../SkYuzey';

type Props = {
  testID: string;
  baslik: string;
  bilgi?: string;
  rozet?: React.ReactNode;
  /** Tek satır durum ("Pro Trading · Blockchain"). */
  satir: string;
  etiket: string;
  deger: string;
  gorsel: ImageSourcePropType;
  basildi: () => void;
};

/** Sayaç etiketinin sonundaki iki nokta etiket rolünde düşer ("Open Positions:" → "Open Positions"). */
export const etiketSade = (metin: string): string => metin.replace(/\s*:\s*$/, '');

export const SkModulKarti: React.FC<Props> = ({ testID, baslik, bilgi, rozet, satir, etiket, deger, gorsel, basildi }) => (
  <Pressable testID={testID} accessibilityRole="button" onPress={basildi} style={styles.dis}>
    <SkYuzeyKarti baslik={baslik} bilgi={bilgi} rozet={rozet}>
      <View style={styles.govde}>
        <View style={styles.sol}>
          <SkYuzeyDurumu metin={satir} />
          <SkYuzeyEtiketi metin={etiketSade(etiket)} />
          <SkYuzeyDegeri metin={deger} />
        </View>
        <Image source={gorsel} style={styles.gorsel} resizeMode="contain" />
      </View>
    </SkYuzeyKarti>
  </Pressable>
);

const styles = StyleSheet.create({
  dis: { marginHorizontal: 16 },
  govde: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sol: { flex: 1, gap: 6 },
  gorsel: { width: 96, height: 72 },
});
