import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const guidelineBaseWidth = 393;
const guidelineBaseHeight = 852;

const horizontalScale = (size: number) => (width / guidelineBaseWidth) * size;
const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (horizontalScale(size) - size) * factor;

/** Dokunma hedefi (iOS `dokunmaTabani`, plan §0.3): 44 dp. */
export const DOKUNMA_HEDEFI = 44;
/**
 * Görsel ölçü sabit kalır, dokunma alanı 44 dp'ye açılır (X76 R6). `gen` verilmezse
 * yalnız dikey açılır: genişliği zaten yeten ya da yan yana dizili öğe.
 */
export const dokunmaPayi = (boy: number, gen: number = DOKUNMA_HEDEFI) => {
  const d = Math.max(0, (DOKUNMA_HEDEFI - boy) / 2);
  const y = Math.max(0, (DOKUNMA_HEDEFI - gen) / 2);
  return { top: d, bottom: d, left: y, right: y };
};

export { horizontalScale, verticalScale, moderateScale };
