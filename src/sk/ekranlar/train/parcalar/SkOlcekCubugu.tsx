/**
 * TRAIN · ölçek çubuğu (R-F · G) — iOS `SKOlcekCubugu` + `SKOlcekOlcusu`. Oran ve eşik DIŞARIDAN (sunucunun sayısından);
 * bileşen yalnız [0, 1]'e sınırlar, sayı yazmaz. Boyut pilot sınıfları: ince 4 (`.sayac`, zemin çizgi rengi) · orta 6
 * (`.olcek`) · büyük 10 (`.olcek.buyuk`; ikisinin zemini çizgi × 0,4). Eşik: 1,5 genişlikte metin rengi çizgi.
 * Oran değişimi `RDLMotion.state` geçişiyle (yerel sürücü, yalnız transform); `gecis={false}` geçişsiz.
 */
import React from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { HAREKET } from '../../../kabuk/tema';
import { renkCozucu, useSkTemaAdi } from '../../../ekran/tema';

export type OlcekBoyutu = 'ince' | 'orta' | 'buyuk';
export const OLCEK_BOYUTU: Readonly<Record<OlcekBoyutu, { yukseklik: number; cizgiZemini: boolean }>> = {
  ince: { yukseklik: 4, cizgiZemini: true },
  orta: { yukseklik: 6, cizgiZemini: false },
  buyuk: { yukseklik: 10, cizgiZemini: false },
};
/** `.olcek` zemini: çizgi rengi × 0,4 (iOS `Color.rdlCizgi.opacity(0.4)`). */
export const OLCEK_ZEMIN_ALFA = 0.4;
export const ESIK_GENISLIGI = 1.5;

/** Oran çizilebilir aralığa: sayı yoksa / sonlu değilse 0 (boş çubuk). */
export const olcekOrani = (d: number | null | undefined): number => (typeof d === 'number' && Number.isFinite(d) ? Math.min(1, Math.max(0, d)) : 0);
/** Eşik konumu (0…1); sayı yoksa işaret yok. */
export const esikOrani = (d: number | null | undefined): number | null => (typeof d === 'number' && Number.isFinite(d) ? Math.min(1, Math.max(0, d)) : null);

export type OlcekRolu = 'veri' | 'amber' | 'kazanc';

export const SkOlcekCubugu: React.FC<{ oran: number | null | undefined; rol?: OlcekRolu; boyut?: OlcekBoyutu; esik?: number | null; gecis?: boolean; testID?: string }> = ({
  oran, rol = 'veri', boyut = 'ince', esik = null, gecis = true, testID,
}) => {
  const r = renkCozucu(useSkTemaAdi());
  const o = olcekOrani(oran);
  const e = esikOrani(esik);
  const b = OLCEK_BOYUTU[boyut];
  const [w, setW] = React.useState(0);
  const deger = React.useRef(new Animated.Value(o)).current;
  React.useEffect(() => {
    if (!gecis) {
      deger.setValue(o);
      return;
    }
    const a = Animated.timing(deger, { toValue: o, duration: HAREKET.state, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [o, gecis, deger]);
  const kayma = deger.interpolate({ inputRange: [0, 1], outputRange: [-w, 0] });
  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={ev => setW(ev.nativeEvent.layout.width)}
      style={[styles.cubuk, { height: b.yukseklik, borderRadius: b.yukseklik / 2, backgroundColor: b.cizgiZemini ? r('cizgi', '') : r('cizgi', '', OLCEK_ZEMIN_ALFA) }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: b.yukseklik / 2, backgroundColor: r(rol, ''), transform: [{ translateX: kayma }] }]} />
      {e !== null && w > 0 ? (
        <View style={[styles.esik, { left: Math.min(Math.max(0, w * e - ESIK_GENISLIGI / 2), w - ESIK_GENISLIGI), backgroundColor: r('metin', '') }]} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  cubuk: { width: '100%', overflow: 'hidden' },
  esik: { position: 'absolute', top: 0, bottom: 0, width: ESIK_GENISLIGI },
});
