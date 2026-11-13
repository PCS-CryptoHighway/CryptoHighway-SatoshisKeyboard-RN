/**
 * TRAIN · sembol sekmeleri (R-F) — iOS `SKP03SembolSekmeleri`. Sekme: üstte kısa ad (etiket, soluk), altta durum sözü
 * (satır rolü, rengi çağıranın rolü); gösterilen sekme 1 px vurgu kenar, öbürleri çizgi. SESSİZ: sekme yalnız grafiğin
 * sembolünü değiştirir (pilot P03-T014:702 sekmesi sessiz, plan §3.3 kataloğunda sekme sesi yok) — haptik/ses yok.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';

export type Sekme = { anahtar: string; ust: string; alt: string; altRol: SkRol };

export const SkSekmeler: React.FC<{ sekmeler: ReadonlyArray<Sekme>; gosterilen: string | null; sec: (anahtar: string) => void; testID?: string }> = ({
  sekmeler, gosterilen, sec, testID,
}) => {
  const r = renkCozucu(useSkTemaAdi());
  return (
    <View testID={testID} style={styles.sira}>
      {sekmeler.map(s => {
        const on = s.anahtar === gosterilen;
        return (
          <Pressable
            key={s.anahtar}
            testID={testID ? `${testID}-${s.anahtar}` : undefined}
            accessibilityRole="tab"
            accessibilityLabel={s.ust}
            accessibilityValue={{ text: s.alt }}
            accessibilityState={{ selected: on }}
            onPress={() => sec(s.anahtar)}
            style={[styles.sekme, { borderColor: on ? r('vurgu', '') : r('cizgi', '') }]}
          >
            <SkYazi rol="etiket" renk={r('soluk', '')} tekSatir>{s.ust}</SkYazi>
            <SkYazi rol="satir" renk={r(s.altRol, '')} mono tekSatir>{s.alt}</SkYazi>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  sira: { flexDirection: 'row', gap: 6 },
  sekme: { flex: 1, minHeight: 44, paddingHorizontal: 4, borderWidth: 1, borderRadius: 6, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
