/**
 * Ekran sarsıntısı (X114-D4-6, Blok 568; iOS `TraumaShake.swift` `.traumaShake()` + `.screenShake`).
 *
 * iOS'ta `MainTabView` kökü sarsılır; RN'de oyun ekranının kökü (rota D4-7'de bağlanınca kabuk
 * kararı ayrı). Tek faz değeri 0→1 `arrive` (0,45 sn) sürülür; x/y dalgası iOS formülünün eşit
 * aralıklı örnekleriyle `interpolate` + `multiply` düğümleridir — yerel sürücü, her karede JS yok,
 * kök yeniden çizilmez. Kapılar iOS gibi: Reduce Motion ∨ `screenShake` kapalı → sarsmaz;
 * `motion` kapalı → anında sükûnet (iOS `honest` → nil).
 */
import { Animated, Easing } from 'react-native';
import { efektDegerleri } from '../../../ekranlar/ayarlar/efekt';
import { SARSINTI, sarsintiOrnekleri, sarsintiYolu } from './patlama';

const faz = new Animated.Value(1);
const yol = new Animated.Value(0);
let azHareket = false;
let sonSiddet: number | null = null;

/** Reduce Motion bayrağı (host `useHareketKapisi().az` ile besler). */
export const sarsintiKapisi = (az: boolean) => {
  azHareket = az;
};

/** iOS `.screenShake` postu: şiddet 0,1…1 (TraumaScale merdiveni). */
export const sars = (siddet: number): void => {
  const e = efektDegerleri();
  if (azHareket || !e.screenShake) return;
  sonSiddet = siddet;
  yol.setValue(sarsintiYolu(siddet, e.intensity));
  faz.stopAnimation();
  faz.setValue(0);
  if (!e.motion) {
    faz.setValue(1);
    return;
  }
  Animated.timing(faz, { toValue: 1, duration: SARSINTI.sureSn * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
};

/** Test ölçüsü: son sarsıntının şiddeti (kapı yuttuysa null kalır). */
export const __sonSarsinti = () => sonSiddet;
export const __sarsintiSifirla = () => {
  sonSiddet = null;
  faz.setValue(1);
  yol.setValue(0);
};

const ornek = sarsintiOrnekleri();
const dalgaX = faz.interpolate({ inputRange: ornek.faz, outputRange: ornek.x });
const dalgaY = faz.interpolate({ inputRange: ornek.faz, outputRange: ornek.y });

/** Kökün dönüşümü — bir kez kurulur, modül ömrünce aynı düğümler. */
export const SARSINTI_DONUSUMU = [{ translateX: Animated.multiply(yol, dalgaX) }, { translateY: Animated.multiply(yol, dalgaY) }];
