/**
 * Oyun ekranının hareket kapısı (X114-D4-4; iOS `ReaderPresence.paused` + `AmbientGate`).
 *
 * · `az` — sistemin Reduce Motion'u. Açıkken yol alan hareket yok: faz geçişi 0,12 sn
 *   opaklık/konum geçişine iner (iOS `RDLMotion.honest`), tier şok halkası atmaz.
 * · `ortam` — idle nefes, salınım ve göz parıltısı döngüleri: Ayarlar › Graphics «ambient»
 *   açık VE Reduce Motion kapalı. Kapalıyken usta ve oda statik tek karede durur (ışıksız değil).
 *   iOS kapısındaki düşük güç kipi RN'de okunmuyor (Android eşi yok) — bilinen fark.
 * · `hareket` — Ayarlar «motion»: kapalıyken geçişler animasyonsuz anında oturur (iOS `honest` → nil).
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import { efektTuketicisiKaydet, useEfektAyarlari } from '../../ekranlar/ayarlar/efekt';
import { HAREKET_IOS } from '../../tema/tokens';
import { yay } from '../../tema/roller';

/** iOS `RDLMotion.honest`: Reduce Motion'da hareket yerine bu kadar süren geçiş (sn). */
export const DURUST_SURE = 0.12;
/** iOS `RDLMotion.panel` yayı (faz yaklaşması). */
export const PANEL_YAYI = yay(HAREKET_IOS.yay.panel);

export const useHareketKapisi = () => {
  const [az, setAz] = useState(false);
  const ambient = useEfektAyarlari(s => s.ambient);
  const hareket = useEfektAyarlari(s => s.motion);
  useEffect(() => {
    // Bu katman «ambient» ve «motion» kanallarını OKUR: Ayarlar paneli satırı kilitsiz gösterir (A-15 sözü).
    efektTuketicisiKaydet('ambient');
    efektTuketicisiKaydet('motion');
    let canli = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(v => canli && setAz(!!v))
      .catch(() => {});
    const abone = AccessibilityInfo.addEventListener?.('reduceMotionChanged', v => setAz(!!v));
    return () => {
      canli = false;
      abone?.remove?.();
    };
  }, []);
  return { az, hareket, ortam: ambient && !az };
};

export type HareketKapisi = { az: boolean; hareket: boolean };

/**
 * iOS `RDLMotion.honest(asıl, travel:)`: «motion» kapalı → animasyonsuz, değer anında oturur (null döner);
 * Reduce Motion → 0,12 sn easeInOut; değilse asıl animasyon. Hepsi yerel sürücüde.
 * `yolAlir = false` (iOS `travel: false`, yalnız opaklık/renk): Reduce Motion asıl animasyonu değiştirmez.
 */
export const durust = (
  v: Animated.Value,
  to: number,
  k: HareketKapisi,
  asil: () => Animated.CompositeAnimation,
  yolAlir = true,
): Animated.CompositeAnimation | null => {
  if (!k.hareket) {
    v.setValue(to);
    return null;
  }
  if (k.az && yolAlir) {
    return Animated.timing(v, { toValue: to, duration: DURUST_SURE * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
  }
  return asil();
};
