/**
 * TRAIN · segment seçici (R-F) — iOS `SKSegmentSecici` (`SKP06Parcalari`). Öğe: ad (+ isteğe bağlı alt satır, soluk);
 * seçili öğe çiple aynı rol (`SECIM`). Kilitli grup (`acik` false) ve tek tek kapalı öğe (`kapali`) görünür biçimde
 * kilitli: opaklık 0,55 (pilot `.seg button:disabled{opacity:.55}`, P06-Y012:17), dokunuş geçmez. Erişim etiketi yalnız
 * ad, alt satır değer (d2 bulgu 5: canlı fiyat etikete karışmaz). Söz ve sayı çağırandan.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { OLCU, renkCozucu, useSkTemaAdi } from '../../../ekran/tema';
import { SECIM } from './SkSecimCipi';

/** iOS `SKSegmentSecici.kilitliOpaklik` — kaydırıcı da bunu okur. */
export const KILITLI_OPAKLIK = 0.55;

export type SegmentOgesi<D extends string | number> = { deger: D; ad: string; alt?: string };
/** Öğe dokunuş alır mı ve opaklığı (iOS iki `allowsHitTesting` + iki `opacity`). */
export const segmentHali = (acik: boolean, kapali: boolean): { dokunur: boolean; opaklik: number } => ({
  dokunur: acik && !kapali,
  opaklik: !acik || kapali ? KILITLI_OPAKLIK : 1,
});

export function SkSegmentSecici<D extends string | number>({ ogeler, secili, acik = true, kapali = [], sec, testID }: {
  ogeler: ReadonlyArray<SegmentOgesi<D>>;
  secili: D | null;
  acik?: boolean;
  kapali?: ReadonlyArray<D>;
  sec: (d: D) => void;
  testID?: string;
}) {
  const r = renkCozucu(useSkTemaAdi());
  return (
    <View testID={testID} style={styles.sira}>
      {ogeler.map(o => {
        const s = o.deger === secili;
        const h = segmentHali(acik, kapali.includes(o.deger));
        return (
          <Pressable
            key={String(o.deger)}
            testID={testID ? `${testID}-${o.deger}` : undefined}
            accessibilityRole="button"
            accessibilityLabel={o.ad}
            accessibilityValue={o.alt ? { text: o.alt } : undefined}
            accessibilityState={{ selected: s, disabled: !h.dokunur }}
            disabled={!h.dokunur}
            onPress={() => { his('light'); sec(o.deger); }}
            style={[styles.oge, {
              opacity: h.opaklik,
              backgroundColor: s ? r('vurgu', '', SECIM.seciliZeminAlfa) : r('girdi', ''),
              borderColor: s ? r('vurgu', '') : r('cizgi', ''),
              borderWidth: s ? SECIM.seciliKenar : SECIM.kenar,
            }]}
          >
            <SkYazi rol="dugme" renk={s ? r('vurgu', '') : r('metin', '')} mono tekSatir>{o.ad}</SkYazi>
            {o.alt ? <SkYazi rol="etiket" renk={r('soluk', '')} mono tekSatir>{o.alt}</SkYazi> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sira: { flexDirection: 'row', gap: 6 },
  oge: { flex: 1, minHeight: SECIM.yukseklik, borderRadius: OLCU.cipKosesi, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 4 },
});
