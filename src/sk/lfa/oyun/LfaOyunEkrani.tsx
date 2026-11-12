/**
 * SK LFA oyun ekranı — çekirdek (X114-D4-1; iOS `LFAPlayView` eşi, `X114-D4-RN-LFA-NOTU-2026-11-10.md`).
 *
 * Bu dilim: tam ekran dokunma yüzeyi · kombo bloğu + kademe merdiveni · aksiyon rayı + SK alt payı,
 * hepsi var olan `LFAStore` + WS sözleşmesine bağlı (sunucu gerçeği; cihaz yalnız iyimser sayar).
 * Sonraki dilimler: D4-2 dil · D4-3 koç ve hale · D4-4 usta ve oda (A-5, bu dosyada bağlı) · D4-5 çevrimdışı kutu ·
 * D4-6 kaplamalar · D4-7 rota. ROTA BAĞLI DEĞİL: Classic `LFAScreen`, Mini ve Laser aynen durur.
 *
 * Katman sırası (Android dokunuşu en üstteki kardeşe verir — X94b): zemin → usta → oda aurası (D4-4,
 * ikisi de `pointerEvents none`) → yüzey → kombo (`pointerEvents none`, yüzeyi delmez) → koç (D4-3, bindirme, `pointerEvents none`) → ray (en üstte,
 * hapları yüzeyin altında kalmaz).
 * Kök hiçbir store alanına abone değildir; kombo ve pencereler yapraklarda okunur.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema';
import { DokunmaYuzeyi } from './DokunmaYuzeyi';
import { KomboBlogu } from './KomboBlogu';
import { AksiyonRayi } from './AksiyonRayi';
import { KocKatmani } from './koc/KocKatmani';
import { DusenVurusSatiri } from './DusenVurusSatiri';
import { Usta } from './usta/Usta';
import { OdaAurasi } from './oda/OdaAurasi';
import { useOyunYerlesimi } from './yerlesim';

export const LfaOyunEkrani: React.FC<{ altPay?: number }> = ({ altPay }) => {
  const r = useTema().renk;
  return (
    <View
      testID="lfa-oyun-ekrani"
      style={[styles.kok, { backgroundColor: r.zemin }]}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout;
        useOyunYerlesimi.getState().odaOlc({ w: width, h: height });
      }}
    >
      {/* D4-4: usta zemin katmanında, yüzeyin ALTINDA (iOS FocusChamberEnvironment) — dokunuşa görünmez. */}
      <Usta />
      {/* D4-4: odanın aurası sayının arkasında (iOS oyun alanı zemini) — «sayı bir ışık kaynağı». */}
      <OdaAurasi />
      <DokunmaYuzeyi />
      <View pointerEvents="box-none" style={styles.govde}>
        <View pointerEvents="none" style={styles.ust}>
          <KomboBlogu />
          <DusenVurusSatiri />
        </View>
        <KocKatmani />
        <AksiyonRayi altPay={altPay} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  kok: { flex: 1 },
  govde: { flex: 1, justifyContent: 'space-between' },
  ust: { flex: 1, justifyContent: 'center' },
});
