/**
 * Skor balonu (Blok 563; iOS `LFAPlayView.scoreBubble` L1213–1249 + yer ayırma L730–734).
 *
 * Oyun alanının altında; YERİ SIFIRDA DA AYRILIR (36 pt, üstten 8): hero dikey ortalı, balon ilk
 * puanla doğunca sayı ve halkalar zıplamaz. `rawScore ≠ 0` iken «SCORE» (`satir` rolü, soluk; TR
 * «PUAN», iOS `Text("SCORE")` cümle-anahtarı) + `displayScore` (14 pt kalın eş aralıklı, kuşanılan aksan).
 * Kapsül: iOS `.ultraThinMaterial` + `rdlGirdi` (Pro'da `bgDeepEnd`) %35 + aksan kenarı (%18, 0,5 pt).
 * Bilinen fark: malzemenin bulanıklığı RN'de yok (`rdlCam` zemini). Dokunuşu delmez.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useLFAStore } from '../../../store/LFA/LFAStore';
import { useTema } from '../../tema';
import { SkYazi } from '../../kabuk/SkYazi';
import { SABIT } from '../../ekranlar/rehber/renk';
import { useGiyilenAksan } from './aksan';
import { oyunT } from './dil';

export const SKOR_YERI = 36;
export const SKOR_UST = 8;

const alfaEkle = (renk: string, a: number) => {
  const h = renk.replace('#', '').slice(0, 6);
  const k = (i: number) => parseInt(h.slice(2 * i, 2 * i + 2), 16);
  return `rgba(${k(0)},${k(1)},${k(2)},${a})`;
};

export const SkorBalonu: React.FC = () => {
  const t = useTema();
  const aksan = useGiyilenAksan();
  const ham = useLFAStore(s => s.rawScore);
  const skor = useLFAStore(s => s.displayScore);
  const ton = t.ad === 'pro' ? `#${SABIT.bgDeepEnd}` : t.renk.girdi;
  return (
    <View testID="lfa-oyun-skor-yeri" pointerEvents="none" style={styles.yer}>
      {ham !== '0' ? (
        <View testID="lfa-oyun-skor" style={[styles.kapsul, { backgroundColor: t.renk.cam, borderColor: alfaEkle(aksan, 0.18) }]}>
          <View style={[StyleSheet.absoluteFill, styles.ton, { backgroundColor: alfaEkle(ton, 0.35) }]} />
          <SkYazi rol="satir" renk={t.renk.soluk} numberOfLines={1}>{oyunT('SCORE')}</SkYazi>
          <Text style={[styles.skor, { color: aksan }]} numberOfLines={1}>{skor}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  yer: { minHeight: SKOR_YERI, marginTop: SKOR_UST, alignItems: 'center', justifyContent: 'center' },
  kapsul: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 0.5,
    overflow: 'hidden',
  },
  ton: { borderRadius: 999 },
  skor: { fontSize: 14, fontWeight: '900', fontFamily: 'monospace', fontVariant: ['tabular-nums'] },
});
