/**
 * SK LFA oyun ekranı — çekirdek (X114-D4-1; iOS `LFAPlayView` eşi, `X114-D4-RN-LFA-NOTU-2026-11-10.md`).
 *
 * Bu dilim: tam ekran dokunma yüzeyi · kombo bloğu + kademe merdiveni · aksiyon rayı + SK alt payı,
 * hepsi var olan `LFAStore` + WS sözleşmesine bağlı (sunucu gerçeği; cihaz yalnız iyimser sayar).
 * Sonraki dilimler: D4-2 dil · D4-3 koç ve hale · D4-4 usta ve oda (A-5, bu dosyada bağlı) · D4-5 çevrimdışı kutu ·
 * D4-6 kaplamalar (Blok 563: Dōjō ritüeli, usta mantrası, zirve töreni; Omegatsu sonucu ve «+N» sonra) · D4-7 rota. ROTA BAĞLI DEĞİL: Classic `LFAScreen`, Mini ve Laser aynen durur.
 *
 * Blok 563 görsel eşlik (iOS `LFAPlayView.body` L512–749): odanın dünyası ve halkaları, lento şeridi
 * («LFA Core»), boştaki «◇ BEGIN THE WORK ◇», APS göstergesi, skor balonunun yeri, ray plakası.
 * Dikey düzen iOS gibi: lento → (boşluk) → sayı bloğu → skor yeri (36 + 8) → (boşluk) → ray; sayı
 * bloğu lento ile ray arasında ortalı (X60-548b G3).
 *
 * Katman sırası (Android dokunuşu en üstteki kardeşe verir — X94b): dünya (taban, ışık, ufuk,
 * halkalar, parçacık, vinyet) → usta → oda aurası (hepsi `pointerEvents none`) → yüzey → gövde:
 * lento (dokunulur) · kombo (`pointerEvents none`, yüzeyi delmez) · APS · koç (bindirme,
 * `pointerEvents none`) · ray (en üstte, hapları yüzeyin altında kalmaz).
 * Kök hiçbir store alanına abone değildir; kombo ve pencereler yapraklarda okunur.
 */
import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema';
import { DokunmaYuzeyi } from './DokunmaYuzeyi';
import { KomboBlogu } from './KomboBlogu';
import { AksiyonRayi } from './AksiyonRayi';
import { KocKatmani } from './koc/KocKatmani';
import { DusenVurusSatiri } from './DusenVurusSatiri';
import { Usta } from './usta/Usta';
import { OdaAurasi } from './oda/OdaAurasi';
import { OdaDunyasi } from './oda/OdaDunyasi';
import { LentoSeridi } from './LentoSeridi';
import { ApsGostergesi } from './ApsGostergesi';
import { SkorBalonu } from './SkorBalonu';
import { DojoRitueli, UstaMantrasi } from './kaplama/Toren';
import { Patlama } from './kaplama/PatlamaKatmani';
import { OmegatsuSonucu } from './kaplama/OmegatsuSonucu';
import { SARSINTI_DONUSUMU } from './kaplama/sarsinti';
import { useOyunYerlesimi } from './yerlesim';

export const LfaOyunEkrani: React.FC<{ altPay?: number }> = ({ altPay }) => {
  const r = useTema().renk;
  return (
    // Blok 568: dünya sarsıntısı kökün dönüşümü (iOS `MainTabView.traumaShake()`); yerel sürücü, kök yeniden
    // çizilmez; `onLayout` dönüşümsüz yerleşimi verir.
    <Animated.View
      testID="lfa-oyun-ekrani"
      style={[styles.kok, { backgroundColor: r.zemin, transform: SARSINTI_DONUSUMU }]}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout;
        useOyunYerlesimi.getState().odaOlc({ w: width, h: height });
      }}
    >
      {/* Blok 563: odanın dünyası (iOS FocusChamberEnvironment.world) — en altta, dokunuşa görünmez. */}
      <OdaDunyasi />
      {/* D4-4: usta dünyanın üstünde, yüzeyin ALTINDA (iOS ReaderPresence) — dokunuşa görünmez. */}
      <Usta />
      {/* D4-4: odanın aurası sayının arkasında (iOS oyun alanı zemini) — «sayı bir ışık kaynağı». */}
      <OdaAurasi />
      <DokunmaYuzeyi />
      <View pointerEvents="box-none" style={styles.govde}>
        <LentoSeridi />
        <View
          pointerEvents="none"
          style={styles.ust}
          // Sayı bloğunun gövdedeki yeri lento şeridinin altından ölçülür (kök koordinatına çevrilir).
          onLayout={e => useOyunYerlesimi.getState().govdeOlc(e.nativeEvent.layout.y)}
        >
          <KomboBlogu />
          <SkorBalonu />
          <DusenVurusSatiri />
        </View>
        <ApsGostergesi />
        <KocKatmani />
        <AksiyonRayi altPay={altPay} />
      </View>
      {/* D4-6 törenler: dokunuşa kapalı bindirme, en üstte (iOS zIndex 49 / 50). */}
      <DojoRitueli />
      <UstaMantrasi />
      {/* Blok 568: «+N» patlamaları ve kademe bannerı — merkez tek yuva (iOS `RealizePopHost`). */}
      <Patlama />
      {/* Blok 568: Omegatsu sonucu — «CHAIN COMPLETE» kartı, dokunuşla kapanır (iOS `LFAOmegatsuResultHost`). */}
      <OmegatsuSonucu />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  kok: { flex: 1 },
  govde: { flex: 1, justifyContent: 'space-between' },
  ust: { flex: 1, justifyContent: 'center' },
});
