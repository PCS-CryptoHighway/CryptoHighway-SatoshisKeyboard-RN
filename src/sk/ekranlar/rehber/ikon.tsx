/**
 * Rehber ikonları (A-23) — iOS SF Symbol adlarının Android çizimi.
 *
 * Kabuğun kuralı (`SkIkon`): pakete yeni VARLIK eklenmez (Reader 2026-09-21),
 * yollar koddur; bilinmeyen ad BOŞ çizer (uydurma yok). Bu dosya yalnız
 * rehber ekranlarının kullandığı adları taşır; test, içerikte geçen her adın
 * burada olduğunu sayar (boş çizim = kırmızı).
 *
 * Biçim: 24×24 alan; her ikon bir ya da birkaç yol. `eo` = even-odd (dolu
 * dairenin içindeki glif DELİK olur — iOS `*.circle.fill` gibi). Rakamlı ve
 * soru işaretli daireler maske + metinle (glif dairede delik).
 *
 * ⚠ Çizimler SF Symbol'ün BİREBİR kopyası değildir (Apple lisansı Apple
 *   platformlarıyla sınırlı); aynı anlamı taşıyan sade geometri. Kare karşılaştırması
 *   ölçülemedi (emülatör yok).
 */
import React, { useId } from 'react';
import Svg, { Defs, G, LinearGradient, Mask, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

type Yol = string | { d: string; eo: true };
const eo = (d: string): Yol => ({ d, eo: true });

const DAIRE = 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z';
const HALKA = 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zm0 2a7 7 0 1 1 0 14a7 7 0 1 1 0-14z';
const KALKAN = 'M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3z';
const MUHUR =
  'M12 1.5l2.6 2.2 3.4-.3.6 3.4 2.9 1.8-1.4 3.1 1.4 3.1-2.9 1.8-.6 3.4-3.4-.3L12 22.5l-2.6-2.2-3.4.3-.6-3.4-2.9-1.8 1.4-3.1-1.4-3.1 2.9-1.8.6-3.4 3.4.3z';
const TIK_KESIK = 'M10.5 15.5L7 12l1.4-1.4 2.1 2.1 5.1-5.1L17 9z';
const X_KESIK = 'M8.5 7.1L12 10.6l3.5-3.5 1.4 1.4-3.5 3.5 3.5 3.5-1.4 1.4-3.5-3.5-3.5 3.5-1.4-1.4 3.5-3.5-3.5-3.5z';
const PARMAK = 'M10 10.5a1.5 1.5 0 0 1 3 0v4l4 .8a2 2 0 0 1 1.6 2.3L18 22h-8l-3.6-4 1.1-1.1L10 18.5z';

export const IKON_YOLLARI: Record<string, Yol[]> = {
  scope: [eo(HALKA), 'M11 1h2v6h-2zM11 17h2v6h-2zM1 11h6v2H1zM17 11h6v2h-6z', 'M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z'],
  'flame.fill': ['M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2.5 1.5 3.5 2 3.5-1-3 0-8 1-10z'],
  sparkles: [
    'M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z',
    'M18 2l.9 2.1L21 5l-2.1.9L18 8l-.9-2.1L15 5l2.1-.9z',
    'M18 15l.7 1.6 1.6.7-1.6.7L18 20l-.7-1.6-1.6-.7 1.6-.7z',
  ],
  sparkle: ['M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'],
  'shield.lefthalf.filled': [
    eo(KALKAN + 'm0 2.1L6 6.4V11c0 3.9 2.5 7.4 6 8.9 3.5-1.5 6-5 6-8.9V6.4l-6-2.3z'),
    'M12 4.1v15.8c-3.5-1.5-6-5-6-8.9V6.4z',
  ],
  'shield.fill': [KALKAN],
  'checkmark.shield.fill': [eo(KALKAN + TIK_KESIK)],
  'crown.fill': ['M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5zM5 19.5h14V22H5z'],
  'chevron.right': ['M9 5l7 7-7 7-1.4-1.4 5.6-5.6-5.6-5.6z'],
  'lock.fill': [eo('M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h1zm2 0h6V8a3 3 0 0 0-6 0v2z')],
  'x.circle.fill': [eo(DAIRE + X_KESIK)],
  'xmark.circle.fill': [eo(DAIRE + X_KESIK)],
  'circle.grid.cross.fill': [
    'M12 2a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM5 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM19 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 16a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
  ],
  percent: ['M18.4 4.2l1.4 1.4L5.6 19.8l-1.4-1.4z', 'M7 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM17 14a3 3 0 1 0 0 6a3 3 0 1 0 0-6z'],
  'checkmark.seal.fill': [eo(MUHUR + TIK_KESIK)],
  'seal.fill': [MUHUR],
  'scroll.fill': [eo('M6 3h11a3 3 0 0 1 3 3v1h-3v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h3V6a3 3 0 0 1 1-3zm2 5v2h7V8zm0 4v2h7v-2z')],
  'arrow.up.circle.fill': [eo(DAIRE + 'M12 6.5l5 5-1.4 1.4-2.6-2.6V17h-2v-6.7l-2.6 2.6L7 11.5z')],
  'minus.circle.fill': [eo(DAIRE + 'M7 11h10v2H7z')],
  'eye.fill': [eo('M12 5c5 0 9 4.5 10 7-1 2.5-5 7-10 7S3 14.5 2 12c1-2.5 5-7 10-7zm0 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8z'), 'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z'],
  banknote: [eo('M2 6h20v12H2zm2 2v8h16V8z'), 'M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z'],
  'checkmark.circle.fill': [eo(DAIRE + 'M10.5 16l-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4z')],
  'arrow.right.circle.fill': [eo(DAIRE + 'M17.5 12l-5 5-1.4-1.4 2.6-2.6H7v-2h6.7l-2.6-2.6L12.5 7z')],
  'arrow.up.right.circle.fill': [eo(DAIRE + 'M9 7h8v8h-2v-4.6l-6.3 6.3-1.4-1.4L13.6 9H9z')],
  'key.fill': [eo('M7 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10zm0 3a2 2 0 1 1 0 4a2 2 0 0 1 0-4z'), 'M11.5 11H22v2h-2v3h-2v-3h-2v2h-2v-2h-2.5z'],
  'bolt.fill': ['M13 2 4 14h6l-1 8 9-12h-6l1-8z'],
  'hand.tap.fill': [PARMAK, 'M11.5 2a5.5 5.5 0 0 1 5.3 7h-2.1a3.5 3.5 0 1 0-6.4 0H6.2A5.5 5.5 0 0 1 11.5 2z'],
  'hand.draw.fill': ['M3 6c3-3 6 3 9 0s6 3 9 0v2.5c-3 3-6-3-9 0s-6-3-9 0z', PARMAK],
  'bolt.trianglebadge.exclamationmark.fill': ['M10 2 3 12h5l-1 7 7-9.5H9l1-7.5z', eo('M18 12l5 9H13zm-.8 3v3h1.6v-3zm0 4v1.4h1.6V19z')],
  timer: [eo('M12 5a8 8 0 1 0 0 16a8 8 0 1 0 0-16zm0 2a6 6 0 1 1 0 12a6 6 0 1 1 0-12z'), 'M10 1h4v2h-4zM11 9h2v5h-2z'],
  'bolt.circle.fill': [eo(DAIRE + 'M13 5l-6 8h4l-1 6 6-8h-4z')],
  'star.fill': ['M12 2l3 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.5 5.6 21.2l1.6-7.1L1.8 9.3 9 8.6z'],
  'chart.line.uptrend.xyaxis': ['M3 3v18h18v-2H5V3H3zm15.3 4-4.3 4.3-3-3L6 13.3 7.4 14.7 11 11l3 3 5.7-5.7L18.3 7z'],
  speedometer: [eo('M12 4a10 10 0 0 1 10 10v4h-3v-2h1v-2a8 8 0 0 0-16 0v2h1v2H2v-4A10 10 0 0 1 12 4z'), 'M11 13.3l5-5 1.4 1.4-5 5A1.5 1.5 0 1 1 11 13.3z'],
  link: [
    'M8.5 14.1l5.6-5.6 1.4 1.4-5.6 5.6z',
    'M10.6 6.3l2.1-2.1a5 5 0 0 1 7.1 7.1l-2.1 2.1-1.4-1.4 2.1-2.1a3 3 0 0 0-4.2-4.2l-2.1 2.1z',
    'M13.4 17.7l-2.1 2.1a5 5 0 0 1-7.1-7.1l2.1-2.1 1.4 1.4-2.1 2.1a3 3 0 0 0 4.2 4.2l2.1-2.1z',
  ],
  'chart.bar.xaxis': ['M3 20h18v2H3zM5 12h3v7H5zM10.5 6h3v13h-3zM16 9h3v10h-3z'],
  'trophy.fill': ['M7 3h10v2h3v3a4 4 0 0 1-3.5 4 5 5 0 0 1-2.5 2.9V17h3v2H7v-2h3v-2.1A5 5 0 0 1 7.5 12 4 4 0 0 1 4 8V5h3V3zm-1 4v1a2 2 0 0 0 1 1.7V7H6zm12 0h-1v2.7A2 2 0 0 0 18 8V7z'],
  'waveform.path.ecg': ['M2 11h4.3L8 6.6l3 11.6 3-9.2 1.8 2h6.2v2h-7.1l-.4-.5-3.5 10.4-3.1-11.8-.7 1.9H2z'],
  'circle.fill': ['M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z'],
  'diamond.fill': ['M12 2l9 10-9 10-9-10z'],
  'arrow.up.forward.circle': [eo('M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zm0 2a8 8 0 1 1 0 16a8 8 0 1 1 0-16z'), 'M9 8h7v7h-2v-3.6l-4.3 4.3-1.4-1.4 4.3-4.3H9z'],
  checkmark: ['M9.5 17L4 11.5l1.4-1.4 4.1 4.1 9.1-9.1L20 6.5z'],
  gearshape: [
    eo('M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10zm0 2.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z'),
    'M11 2h2v4h-2zM11 18h2v4h-2zM2 11h4v2H2zM18 11h4v2h-4zM4.2 5.6l1.4-1.4 2.8 2.8-1.4 1.4zM15.6 17l1.4-1.4 2.8 2.8-1.4 1.4zM4.2 18.4l2.8-2.8 1.4 1.4-2.8 2.8zM15.6 7l2.8-2.8 1.4 1.4-2.8 2.8z',
  ],
  'exclamationmark.triangle.fill': [eo('M12 2l10.5 19h-21zM11 9h2v6h-2zm0 7.5h2v2h-2z')],
  calendar: [eo('M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3zM5 9v10h14V9z'), 'M7 11h3v3H7zm5 0h3v3h-3z'],
  circle: [eo(HALKA)],
  'hammer.fill': ['M4 4h11l3 3v3h-4V8H4z', 'M9 8h3v13a1.5 1.5 0 0 1-3 0z'],
  'rectangle.grid.2x2.fill': ['M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z'],
  'wrench.adjustable.fill': ['M14.5 2a5.5 5.5 0 0 0-5.2 7.3L2.6 16a2 2 0 0 0 0 2.8l2.6 2.6a2 2 0 0 0 2.8 0l6.7-6.7A5.5 5.5 0 0 0 22 9.5l-3.5 3.5-3.5-3.5L18.5 6A5.5 5.5 0 0 0 14.5 2z'],
};

/** Delikli metinle çizilen daireler (rakam / soru işareti). */
export const IKON_METINLERI: Record<string, string> = {
  '1.circle.fill': '1',
  '2.circle.fill': '2',
  '3.circle.fill': '3',
  '4.circle.fill': '4',
  'questionmark.circle.fill': '?',
};

export const ikonVarMi = (ad: string): boolean => ad in IKON_YOLLARI || ad in IKON_METINLERI;

type Props = {
  ad: string;
  boy: number;
  renk: string;
  /** iOS `.foregroundStyle(LinearGradient(colors:, startPoint: .top, endPoint: .bottom))`. */
  gradyan?: [string, string];
};

export const RehberIkon: React.FC<Props> = ({ ad, boy, renk, gradyan }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const dolgu = gradyan ? `url(#g${id})` : renk;
  const tanim = gradyan ? (
    <LinearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor={gradyan[0]} />
      <Stop offset="1" stopColor={gradyan[1]} />
    </LinearGradient>
  ) : null;
  const yazi = IKON_METINLERI[ad];
  if (yazi !== undefined) {
    return (
      <Svg width={boy} height={boy} viewBox="0 0 24 24" testID={`ikon-${ad}`}>
        <Defs>
          {tanim}
          <Mask id={`m${id}`}>
            <Rect x="0" y="0" width="24" height="24" fill="#FFFFFF" />
            <SvgText x="12" y="16.5" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#000000">
              {yazi}
            </SvgText>
          </Mask>
        </Defs>
        <Path d={DAIRE} fill={dolgu} mask={`url(#m${id})`} />
      </Svg>
    );
  }
  const yollar = IKON_YOLLARI[ad];
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24" testID={`ikon-${ad}`}>
      {tanim ? <Defs>{tanim}</Defs> : null}
      {yollar ? (
        <G>
          {yollar.map((y, i) =>
            typeof y === 'string' ? (
              <Path key={i} d={y} fill={dolgu} />
            ) : (
              <Path key={i} d={y.d} fill={dolgu} fillRule="evenodd" clipRule="evenodd" />
            ),
          )}
        </G>
      ) : null}
    </Svg>
  );
};
