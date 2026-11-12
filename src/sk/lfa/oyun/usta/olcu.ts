/**
 * Ustanın ölçüsü — TEK KAYNAK (X114-D4-4; iOS `ReaderFigure.swift` X107 + `ReaderPresence.swift`).
 *
 * Çizim (`Usta.tsx`) ve koç satırı (`koc/kocPayi.ts`) aynı sayıları okur: satır ustanın
 * kapüşonuna ve ışık konisine binmesin diye yeri bu ölçüden hesaplanır (iOS X107).
 * Saf: RN'siz, test edilir.
 */
import type { LfaFazi } from '../faz';

/** Figür alanı: genişlik ekranın 0,52'si (en çok boyun 0,48'i), boy 1,077 katı (iOS `kapusonOlcu`). */
export const kapusonOlcu = (ekran: { w: number; h: number }) => {
  const w = Math.min(ekran.w * 0.52, ekran.h * 0.48);
  return { w, h: w * 1.077 };
};
/** Kapüşon tepesinin figür alanındaki yeri. */
export const TEPE_ORANI = 0.14;
/** Omuz/ışık konisinin bittiği yer. */
export const KONI_SONU_ORANI = 0.8;

/** Tepe `ustY`'ye oturmuş, `olcek` ile tepeden büyütülmüş figürün koni sonu (aynı koordinat). */
export const koniSonuY = (ustY: number, ekran: { w: number; h: number }, olcek: number): number =>
  ustY + (KONI_SONU_ORANI - TEPE_ORANI) * kapusonOlcu(ekran).h * olcek;

/** iOS `ReaderPresence.olcek(phase)`. */
export const FAZ_OLCEGI: Record<LfaFazi, number> = { idle: 0.9, active: 1.0, ultimate: 1.07, omegatsu: 1.12 };

/** iOS `ReaderPresence.presence`: usta uzaktan gelir, doruğa doğru karşına diker. */
export const FAZ_VARLIGI: Record<LfaFazi, { opaklik: number; olcek: number; kalkis: number }> = {
  idle: { opaklik: 0.3, olcek: FAZ_OLCEGI.idle, kalkis: 0 },
  active: { opaklik: 0.55, olcek: FAZ_OLCEGI.active, kalkis: -4 },
  ultimate: { opaklik: 0.75, olcek: FAZ_OLCEGI.ultimate, kalkis: -8 },
  omegatsu: { opaklik: 0.9, olcek: FAZ_OLCEGI.omegatsu, kalkis: -10 },
};

/**
 * Lentonun (iOS `LFAModeStickyHeader` alt çizgisi) altındaki boşluk: kapüşon tepesi bu kadar
 * aşağıdan başlar, faz yaklaşmasındaki en büyük kalkış (−10) da lentoya değmez (iOS X60-E C16).
 * Blok 563'ten beri RN oyun ekranında da lento şeridi var (`LentoSeridi`); tepe `yerlesim.ustaUstY`.
 */
export const LENTO_PAYI = 12;

/** iOS `Color.readerInk` (Color.swift:118) — ustanın mürekkebi, tema dışı sabit. */
export const USTA_MUREKKEP = '#0F4D3E';

/** Nabızlar (iOS `ReaderFigure`): nefes 1 ± 0,02 · sin(2t) · salınım 2 · sin(2,5t) pt · göz 0,55 + 0,45 · (½ + ½ sin 1,3t). */
export const NABIZ = {
  nefesGenlik: 0.02,
  nefesHiz: 2.0,
  salinimPt: 2.0,
  salinimHiz: 2.5,
  gozTaban: 0.55,
  gozHiz: 1.3,
} as const;
/** Bir sinüs turunun süresi (ms): 2π / hız. Yerel sürücü döngüsü yarım turu gidip yarım turu döner. */
export const turMs = (hiz: number) => Math.round(((2 * Math.PI) / hiz) * 1000);

/**
 * Kapüşon çizimi (iOS `drawKapuson`), tuval koordinatında, nabızsız (t = 0, bakış 0).
 * Yollar BİR KEZ üretilir; nefes, salınım ve göz katman dönüşümüdür (A-5 «katman»).
 */
export const kapusonGeometrisi = (ekran: { w: number; h: number }, ustY: number) => {
  const { w, h } = kapusonOlcu(ekran);
  const ox = (ekran.w - w) / 2;
  // iOS `max(0, ustY − h·0,14)`: iOS odası lentonun çok üstünden başlar, kırpma LFA'da hiç tetiklenmez.
  // RN odası lentoda başlar (ustY = 12); kırpılsaydı tepe 12 değil ~31'e iner ve koç payının
  // `koniSonuY`'si figürden ayrışırdı. iOS'taki geometriyle eş olan: figür alanının boş üst %14'ü
  // tuvalin üstüne taşar (orada çizim yok), tepe ustY'de durur.
  const oy = ustY - h * TEPE_ORANI;
  const cx = ox + w * 0.5;
  const tepeY = oy + h * TEPE_ORANI;
  const kapusonAlt = oy + h * 0.54;
  const kapuson =
    `M ${cx} ${tepeY} Q ${cx - w * 0.26} ${oy + h * 0.24} ${cx - w * 0.21} ${kapusonAlt} ` +
    `Q ${cx} ${kapusonAlt + h * 0.05} ${cx + w * 0.21} ${kapusonAlt} ` +
    `Q ${cx + w * 0.26} ${oy + h * 0.24} ${cx} ${tepeY} Z`;
  const omuzUst = kapusonAlt - h * 0.01;
  const omuzAlt = oy + h * KONI_SONU_ORANI;
  const omuz =
    `M ${cx - w * 0.15} ${omuzUst} L ${cx + w * 0.15} ${omuzUst} ` +
    `L ${cx + w * 0.34} ${omuzAlt} L ${cx - w * 0.34} ${omuzAlt} Z`;
  const kenar =
    `M ${cx - w * 0.15} ${omuzUst} L ${cx - w * 0.34} ${omuzAlt} ` +
    `M ${cx + w * 0.15} ${omuzUst} L ${cx + w * 0.34} ${omuzAlt}`;
  const yuzY = oy + h * 0.37;
  return {
    w, h, ox, oy, cx, tepeY, kapusonAlt, omuzUst, omuzAlt, kapuson, omuz, kenar,
    yuz: { cx, cy: yuzY, rx: w * 0.11, ry: h * 0.09 },
    // Seans yüzeyinde göz daima kuyu içinde (iOS K42 `eyeFree: false`); bakış 0'da taban noktası.
    goz: { cx: cx + w * 0.035, cy: yuzY, hale: w * 0.045, cekirdekRx: w * 0.018, cekirdekRy: w * 0.007 },
  };
};

/**
 * Tepe noktasından ölçek (iOS `.scaleEffect(_, anchor: ustY)`): yerel sürücü dönüşümleri görünümün
 * ORTASINDAN uygular; tepeden büyütmek için önce dayanak ortaya taşınır, ölçeklenir, geri alınır.
 * `ortaY` = katmanın dikey ortası. Döner: [öteleme, sonra ölçek, sonra ters öteleme] için dy.
 */
export const dayanakOtelemesi = (ustY: number, ortaY: number) => ustY - ortaY;
