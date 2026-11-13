/**
 * TRAIN · seçim çipi (R-F) — iOS `SKSecimCipi` (`SKPiyasaParcalari`). Söz çağırandan; bileşen metin yazmaz, sayı
 * biçimlemez. Seçili: vurgu yazı · vurgu %15 zemin · 2 px vurgu kenar; değilse girdi zemini · 1 px çizgi kenar.
 * Dokunma hedefi ≥ 44, hafif haptik (iOS `haptic(.light)`).
 */
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { OLCU, renkCozucu, useSkTemaAdi } from '../../../ekran/tema';

/** Seçili hâlin ölçüleri — çip ve segment seçici AYNI rol (iOS iki bileşende aynı sayılar). */
export const SECIM = { seciliZeminAlfa: 0.15, seciliKenar: 2, kenar: 1, yukseklik: 44 } as const;

export const SkSecimCipi: React.FC<{ metin: string; secili: boolean; sec: () => void; testID?: string }> = ({ metin, secili, sec, testID }) => {
  const r = renkCozucu(useSkTemaAdi());
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={metin}
      accessibilityState={{ selected: secili }}
      onPress={() => { his('light'); sec(); }}
      style={[styles.cip, {
        backgroundColor: secili ? r('vurgu', '', SECIM.seciliZeminAlfa) : r('girdi', ''),
        borderColor: secili ? r('vurgu', '') : r('cizgi', ''),
        borderWidth: secili ? SECIM.seciliKenar : SECIM.kenar,
      }]}
    >
      <SkYazi rol="dugme" renk={secili ? r('vurgu', '') : r('metin', '')} mono tekSatir>{metin}</SkYazi>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cip: { flex: 1, minHeight: SECIM.yukseklik, borderRadius: OLCU.cipKosesi, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
