/**
 * Mağaza rehberi (A-16) — iOS `PurchaseScreen.swift › StoreGuideModal`.
 * Auto-present DEĞİL: kapı ⓘ'dir, isteyen çeker (iOS K7 hükmü). Beş bölüm,
 * metinler iOS'un (`guide.*`), oranlar sunucu config'inden türetilmiş hâliyle.
 */
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../tema';
import { mT } from './dil';
import { MYazi } from './bilesenler';
import { alfa } from './renkler';

export const REHBER_BOLUMLERI: ReadonlyArray<[string, readonly string[]]> = [
  ['guide.p1x.title', ['guide.p1x.i1', 'guide.p1x.i2', 'guide.p1x.i3']],
  ['guide.gold.title', ['guide.gold.i1', 'guide.gold.i2', 'guide.gold.i3']],
  ['guide.subs.title', ['guide.subs.i1', 'guide.subs.i2', 'guide.subs.i3', 'guide.subs.i4']],
  ['guide.drop.title', ['guide.drop.i1', 'guide.drop.i2', 'guide.drop.i3', 'guide.drop.i4', 'guide.drop.i5']],
  ['guide.forge.title', ['guide.forge.i1', 'guide.forge.i2', 'guide.forge.i3', 'guide.forge.i4']],
];

export const RehberModali: React.FC<{ acik: boolean; onKapat: () => void }> = ({ acik, onKapat }) => {
  const r = useTema().renk;
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={acik} animationType="slide" onRequestClose={onKapat}>
      <View testID="magaza-rehber" style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
        <View style={styles.baslik}>
          <Pressable
            testID="magaza-rehber-kapat"
            accessibilityRole="button"
            hitSlop={8}
            style={styles.tus}
            onPress={() => {
              // iOS StoreGuideModal "Done": yalnız dismiss() — haptiksiz.
              onKapat();
            }}
          >
            <MYazi renk={r.solukIkincil} inter={[13, 'medium']}>{mT('common.done')}</MYazi>
          </Pressable>
          <MYazi renk={r.metin} inter={[16, 'bold']}>{mT('guide.title')}</MYazi>
          {/* Denge boşluğu (iOS `purchase.done` saydam). */}
          <View style={[styles.tus, styles.saydam]}>
            <MYazi renk={r.metin} inter={[13, 'medium']}>{mT('purchase.done')}</MYazi>
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.icerik, { paddingBottom: 32 + insets.bottom }]}>
          {REHBER_BOLUMLERI.map(([baslik, maddeler]) => (
            <View key={baslik} style={styles.bolum}>
              <MYazi renk={r.soluk} inter={[13, 'bold']}>{mT(baslik)}</MYazi>
              {maddeler.map(m => (
                <View key={m} style={styles.madde}>
                  <MYazi renk={r.brandCyan} inter={[12, 'regular']}>▸</MYazi>
                  <MYazi renk={alfa(r.metin, 0.7)} inter={[12, 'regular']} style={styles.esnek}>{mT(m)}</MYazi>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  esnek: { flex: 1 },
  baslik: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16 },
  tus: { minHeight: 44, justifyContent: 'center' },
  saydam: { opacity: 0 },
  icerik: { paddingHorizontal: 16, gap: 20 },
  bolum: { gap: 8 },
  madde: { flexDirection: 'row', gap: 8 },
});
