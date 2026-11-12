/**
 * Cam bulanıklığı: hedef + zemin (Blok 577; iOS `SKCamZemin` `.ultraThinMaterial` +
 * `rdlCam`, `SKAltNavigator.cam`).
 *
 * ═══ NEDEN HEDEF ═══
 * 4.4.1'in Android BlurView'ı (Dimezis 2.0.4) her karede `android.R.id.content`i UI iş
 * parçacığında YAZILIMLA yeniden çizip bulanıklaştırıyordu; arkada hareket varsa (LFA ~30
 * fps) her kare: Blok 569/577 ölçümü, iki cam açık %98–100 janky, kapalı %0. iOS materyali
 * bunu GPU'da yapar. Yamalı kütüphane (`patches/`, Dimezis bağımlılığı YOK) bulanıklanan
 * içeriği bir hedefte (`BlurTarget`) ister: API 31+ hedef çocuklarını bir RenderNode'a
 * kaydeder, cam o düğümü YALNIZ KENDİ BOYU + bulanıklık payı kadar bir düğümde RenderEffect
 * ile bulanıklaştırır (RenderThread). Dimezis 3'ün tam-hedef katmanı (1080×2400, iki cam)
 * emülatörde senkron evresini 31 ms'ye çıkarıyordu; cam boyunda 0,3 ms (Blok 577 ölçümü).
 *
 * KURAL: hedef, kendisini bulanıklaştıran camı İÇEREMEZ (düğüm kendini çizer) — cam hedefin
 * KARDEŞİDİR. Üst çubuk camı kabuğun `icerik`ini, kapsül dünyanın sahnesini hedefler.
 * Hedef zemini opak verir (`r.zemin`, düğüme kaydedilir): boş bölge kök zeminiyle bulanıklaşır.
 * API < 31: hedef bağlanmaz, cam yalnız `blurType` örtüsünü çizer (kendi sınırında).
 */
import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { BlurTarget, BlurView } from '@react-native-community/blur';
import type { SkDunyaAdi } from './sozlesme';

/** Hedef adları (`nativeID`) — dünya başına tek; cam ile hedef aynı kaynaktan okur. */
export const camHedefi = {
  /** Kabuğun içerik katmanı — üst çubuk + ray camı bunu bulanıklaştırır. */
  icerik: (d: SkDunyaAdi) => `sk-cam-icerik-${d}`,
  /** Dünyanın yığını (kök + itilen ekranlar) — alt kapsül bunu bulanıklaştırır. */
  sahne: (d: SkDunyaAdi) => `sk-cam-sahne-${d}`,
};

type HedefProps = { ad: string; style?: StyleProp<ViewStyle>; children: React.ReactNode };

/** Bulanıklanacak içerik. Camı İÇERMEZ (cam kardeşte durur). */
export const SkCamHedefi: React.FC<HedefProps> = ({ ad, style, children }) => (
  <BlurTarget nativeID={ad} testID={ad} style={style}>
    {children}
  </BlurTarget>
);

/** Camın bulanıklık katmanı; `hedef` bir `SkCamHedefi`nin adı. Kabın kırpması gerekir (Blok 567). */
export const SkCamBulaniklik: React.FC<{ hedef: string; miktar: number }> = ({ hedef, miktar }) => (
  <BlurView blurType="dark" blurAmount={miktar} blurTarget={hedef} style={StyleSheet.absoluteFill} />
);
