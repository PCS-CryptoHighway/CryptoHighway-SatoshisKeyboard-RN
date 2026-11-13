/**
 * TRAIN · kalıp yüzeyinin tostu (R-F · J, RN'de yeni) — iOS `SKTrainToast`. Yeni olay → tost; metin çağırandan
 * (`SKBolgeSunum.yeniOlaylar` eşi kalıp diliminde). Görünüş: kart malzemesi (opak: sayfa zemini + kart katmanı) · 1 px
 * amber kenar · köşe 8 · GÖLGESİZ (pilotta `box-shadow` yok) · gövde yazısı, sarar. Süre `TOAST_SURESI_SN` = 4,5 sn
 * (pilotun 4500 ms'si, iOS `SKBolgeSunum.toastSuresi`); yeni kimlik süreyi yeniden başlatır. Dokunuş geçirir. Sessiz:
 * ses kalıbın katalog olayında, tostta değil.
 */
import React from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { HAREKET, OLCU, rdl } from '../../../kabuk/tema';
import { renkCozucu, useSkTemaAdi } from '../../../ekran/tema';

export const TOAST_SURESI_SN = 4.5;
export type TrainToastIcerigi = { id: string; metin: string };

export const TrainToast: React.FC<{ icerik: TrainToastIcerigi | null; kapandi: (id: string) => void; testID?: string }> = ({ icerik, kapandi, testID = 'train-toast' }) => {
  const r = renkCozucu(useSkTemaAdi());
  const opaklik = React.useRef(new Animated.Value(0)).current;
  const id = icerik?.id ?? null;
  const kapat = React.useRef(kapandi);
  kapat.current = kapandi;
  React.useEffect(() => {
    if (id === null) return;
    opaklik.setValue(1);
    if (icerik) AccessibilityInfo.announceForAccessibility?.(icerik.metin);
    let anim: Animated.CompositeAnimation | null = null;
    const z = setTimeout(() => {
      anim = Animated.timing(opaklik, { toValue: 0, duration: HAREKET.reveal, easing: Easing.out(Easing.ease), useNativeDriver: true });
      anim.start(({ finished }) => { if (finished) kapat.current(id); });
    }, TOAST_SURESI_SN * 1000);
    return () => { clearTimeout(z); anim?.stop(); };
  }, [id, opaklik]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnız yeni kimlik süreyi başlatır
  if (!icerik) return null;
  const zemin = rdl();
  return (
    <View pointerEvents="none" style={styles.dis}>
      <Animated.View testID={testID} accessibilityLiveRegion="polite" style={[styles.tost, { opacity: opaklik, backgroundColor: zemin.zemin, borderColor: r('amber', '') }]}>
        <View style={[StyleSheet.absoluteFill, styles.kart, { backgroundColor: zemin.kart }]} />
        <SkYazi rol="satirMetni" renk={zemin.metin}>{icerik.metin}</SkYazi>
      </Animated.View>
    </View>
  );
};

const KOSE = 8;
const styles = StyleSheet.create({
  dis: { paddingHorizontal: 12 },
  tost: { borderWidth: 1, borderRadius: KOSE, paddingVertical: OLCU.yogunKartIcBosluk, paddingHorizontal: 12, overflow: 'hidden' },
  kart: { borderRadius: KOSE },
});
