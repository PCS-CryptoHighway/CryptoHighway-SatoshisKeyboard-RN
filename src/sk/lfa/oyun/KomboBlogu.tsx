/**
 * Kombo bloğu (X114-D4-1; iOS `LFAPlayView.comboDisplay` L1284–1437 + `comboTierSatiri` L1440–1483).
 *
 * - 80 pt kalın eş aralıklı rakam, vurgu renginde (iOS: giyilen doktrinin rengi; RN'de doktrin
 *   verisi yok → temanın vurgusu, D4-4'te doktrinle değişir).
 * - SIFIR YASASI: kombo 0'da rakam boş, ama 86 pt yer ayrılır — düzen zıplamaz.
 * - Kademe satırı: iOS `ComboTier` merdiveni (`rehber/icerik.ts › KOMBO_BASAMAKLARI`, iOS'ta
 *   da kasıtlı EN) + «n/10» basamağı; idle'da sessiz. Renk basamağın kendi parıltısı.
 * - Yalnız bu yaprak kombo'ya abone: dokunuşta ekran kökü yeniden çizilmez (iOS sıcak yol kuralı).
 * - Arkasında odanın aurası (D4-4, `oda/OdaAurasi`); memo, kombo saydıkça yeniden çizilmez.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useLFAStore, selectCombo } from '../../../store/LFA/LFAStore';
import { useTema } from '../../tema';
import { SkYazi } from '../../kabuk/SkYazi';
import { KOMBO_BASAMAKLARI, basamakEtiketi, komboBasamagi } from '../../ekranlar/rehber/icerik';
import { renk } from '../../ekranlar/rehber/renk';
import { KOMBO_HALE_YARICAP, OkunurlukHalesi } from './koc/OkunurlukHalesi';
import { OdaAurasi } from './oda/OdaAurasi';
import { useOyunYerlesimi } from './yerlesim';

export const RAKAM_PUNTO = 80;
export const RAKAM_YERI = 86;
/**
 * Punto basamak sayısından (ölçüm yok): `adjustsFontSizeToFit` Android'de her değer değişiminde
 * metni yeniden ölçüyordu — D4-0 betiğiyle janky %78–82, yavaş UI 18–22 (sıcak yol). Eş aralıklı
 * yazıda bir basamak ≈ 0,6 em; 6 basamağa dek 80, üstünde genişliğe sığacak kadar küçülür.
 */
const SIGAN_GENISLIK = 360;
export const rakamPuntosu = (kombo: number): number => {
  const basamak = Math.max(1, String(Math.max(0, Math.floor(kombo))).length);
  return Math.min(RAKAM_PUNTO, Math.floor(SIGAN_GENISLIK / (basamak * 0.6)));
};

export const KomboBlogu: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const kombo = useLFAStore(selectCombo);
  const basamak = komboBasamagi(kombo);
  const tanim = basamak > 0 ? KOMBO_BASAMAKLARI[basamak - 1] : null;

  return (
    <View
      testID="lfa-oyun-kombo"
      pointerEvents="none"
      style={styles.kutu}
      // X107 — koç satırının tavanı: sayı bloğunun tepesi (kök koordinatı; yalnız yerleşimde yazılır).
      onLayout={e => useOyunYerlesimi.getState().komboOlc(e.nativeEvent.layout.y)}
    >
      <View style={styles.rakamYeri}>
        {/* D4-4: odanın aurası sayının arkasında — «sayı bir ışık kaynağı». Memo: dokunuşta çizilmez. */}
        <OdaAurasi />
        <Text
          testID="lfa-oyun-kombo-rakam"
          style={[styles.rakam, { color: r.vurgu, fontSize: rakamPuntosu(kombo) }]}
          numberOfLines={1}
        >
          {kombo > 0 ? String(kombo) : ''}
        </Text>
      </View>
      {tanim ? (
        <View testID="lfa-oyun-kademe" style={styles.kademe}>
          {/* X97 #13: «COMBO» etiketi merkez halede kaybolmasın — okunurluk zemini (iOS 90). */}
          <OkunurlukHalesi yaricap={KOMBO_HALE_YARICAP} testID="lfa-oyun-kademe-hale" />
          <SkYazi rol="etiket" renk={renk(tanim.parilti, t)} tekSatir>{tanim.etiket}</SkYazi>
          <SkYazi rol="etiket" renk={r.soluk} tekSatir mono>{basamakEtiketi(basamak)}</SkYazi>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  kutu: { alignItems: 'center', gap: 6 },
  rakamYeri: { minHeight: RAKAM_YERI, justifyContent: 'center', alignSelf: 'stretch', alignItems: 'center' },
  rakam: { fontWeight: '900', fontFamily: 'monospace', fontVariant: ['tabular-nums'] },
  kademe: { alignItems: 'center', gap: 2, overflow: 'visible' },
});
