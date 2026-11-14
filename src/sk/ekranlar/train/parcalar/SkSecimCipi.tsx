/**
 * TRAIN · seçim çipi (R-F) — iOS `SKSecimCipi` (`SKPiyasaParcalari`). Söz çağırandan; bileşen metin yazmaz, sayı
 * biçimlemez. Seçili: vurgu yazı · vurgu %15 zemin · 2 px vurgu kenar; değilse girdi zemini · 1 px çizgi kenar.
 * Dokunma hedefi ≥ 44, hafif haptik (iOS `haptic(.light)`). `siradaki` (X200, P18; iOS 407f9ae8): seçili olmayan çip vurgu
 * kenarı (1,5) + üst kenarın ortasında dolgu rozet (NEXT / SIRADAKİ) — yerleşim değişmez, çipler hizalı kalır.
 * `altSatir` (X224, P18; iOS d2cb76cb): isteğe bağlı ikinci satır (satır metni, «—» soluk); verilmezse tek satır (öteki çağıranlar).
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { SkRozet } from '../../../ekran/SkYuzey';
import { his } from '../../../kabuk/his';
import { OLCU, renkCozucu, useSkTemaAdi } from '../../../ekran/tema';

/** Seçili hâlin ölçüleri — çip ve segment seçici AYNI rol (iOS iki bileşende aynı sayılar). */
export const SECIM = { seciliZeminAlfa: 0.15, seciliKenar: 2, siradakiKenar: 1.5, kenar: 1, yukseklik: 44 } as const;

export const SkSecimCipi: React.FC<{ metin: string; secili: boolean; sec: () => void; testID?: string; siradaki?: string; altSatir?: string }> = ({ metin, secili, sec, testID, siradaki, altSatir }) => {
  const r = renkCozucu(useSkTemaAdi());
  const deger = [siradaki, altSatir].filter(Boolean).join(', ');
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={metin}
      accessibilityState={{ selected: secili }}
      accessibilityValue={deger ? { text: deger } : undefined}
      onPress={() => { his('light'); sec(); }}
      style={[styles.cip, {
        backgroundColor: secili ? r('vurgu', '', SECIM.seciliZeminAlfa) : r('girdi', ''),
        borderColor: secili || siradaki ? r('vurgu', '') : r('cizgi', ''),
        borderWidth: secili ? SECIM.seciliKenar : siradaki ? SECIM.siradakiKenar : SECIM.kenar,
      }]}
    >
      <SkYazi rol="dugme" renk={secili ? r('vurgu', '') : r('metin', '')} mono tekSatir>{metin}</SkYazi>
      {altSatir !== undefined ? (
        <SkYazi testID={testID ? `${testID}-alt` : undefined} rol="satirMetni" renk={altSatir === '—' ? r('soluk', '') : r('metin', '')} mono tekSatir>{altSatir}</SkYazi>
      ) : null}
      {siradaki ? (
        <View pointerEvents="none" style={styles.rozet}><SkRozet testID={testID ? `${testID}-siradaki` : undefined} metin={siradaki} rol="vurgu" bicim="dolgu" /></View>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  rozet: { position: 'absolute', top: -9, left: 0, right: 0, alignItems: 'center' },
  cip: { flex: 1, minHeight: SECIM.yukseklik, borderRadius: OLCU.cipKosesi, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
