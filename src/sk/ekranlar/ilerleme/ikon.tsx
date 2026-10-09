/**
 * İLERLEME glifleri (A-18) — iOS'un SF Symbol adlarının Android karşılığı.
 *
 * Kabuğun `SkIkon` kuralı: yollar KODDUR (pakete ikon kütüphanesi/varlık
 * eklenmez), ad iOS'taki SF adıdır, bilinmeyen ad BOŞ çizer (uydurma glif
 * yok). Kabukta olan beş ad (`flame.fill` · `bolt.fill` · `trophy.fill` ·
 * `chart.line.uptrend.xyaxis` · `info.circle`) oradan gelir; burada yalnız
 * bu dilimin dört ekranının istediği adlar. 24×24 ızgara.
 */
import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { SkIkon } from '../../kabuk/SkIkon';

type Parca =
  | { d: string; cizgi?: number; delik?: boolean } // dolgu; `cizgi` → kontur; `delik` → evenodd oyuk
  | { daire: [number, number, number]; cizgi?: number }
  | { kutu: [number, number, number, number, number]; cizgi?: number };

const D = (d: string): Parca => ({ d });
const C = (d: string, cizgi = 1.8): Parca => ({ d, cizgi });
/** Dolu daire + içi OYUK işaret (SF `*.circle.fill`): evenodd deliği, zemin görünür. */
const DAIRE_YOLU = 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z';
const OYUK = (ic: string): Parca => ({ d: DAIRE_YOLU + ic, delik: true });

const GLIFLER: Record<string, Parca[]> = {
  // ── Streak Hub ──
  'figure.walk': [
    { daire: [13, 4, 2] },
    D('M11 7h3l3 4 3 1-.6 1.9L15.5 13l-1-1.3-.8 3.4 2.8 3V23h-2v-4l-2.6-2.6L10.8 23H8.7l2.3-9.2-1.6.8V18h-2v-4.6L11 11z'),
  ],
  clock: [{ daire: [12, 12, 9], cizgi: 1.8 }, C('M12 7v5l3.5 2')],
  sparkles: [D('M10 2l1.6 4.9L16.5 8.5l-4.9 1.6L10 15l-1.6-4.9L3.5 8.5l4.9-1.6zM18 13l.9 2.6 2.6.9-2.6.9L18 20l-.9-2.6-2.6-.9 2.6-.9z')],
  sparkle: [D('M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z')],
  scope: [{ daire: [12, 12, 7.5], cizgi: 1.8 }, { daire: [12, 12, 2] }, C('M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5')],
  'rectangle.3.group.fill': [{ kutu: [2, 3, 9, 8, 1.5] }, { kutu: [13, 3, 9, 8, 1.5] }, { kutu: [2, 13, 20, 8, 1.5] }],
  // ── Daily Challenge ──
  'calendar.badge.clock': [
    C('M4 6h14v6M4 6v13h8M4 10h14M8 3.5v4M14 3.5v4'),
    { daire: [17.5, 17.5, 4.5], cizgi: 1.6 },
    C('M17.5 15.5v2l1.4 1', 1.4),
  ],
  'calendar.badge.checkmark': [C('M4 6h14v6M4 6v13h8M4 10h14M8 3.5v4M14 3.5v4'), C('M13.5 17.5l2.5 2.5 5-5', 2)],
  'hand.tap.fill': [
    D('M10 9.5a1.5 1.5 0 0 1 3 0V14l1.2-.4a1.5 1.5 0 0 1 1.9 1l.1.1 3.4 1.1a1.8 1.8 0 0 1 1.2 2.2L19 23h-8.5l-4-4.6a1.6 1.6 0 0 1 2.3-2.2L10 17.3z'),
    C('M6.5 9.5a5 5 0 0 1 10 0', 1.5),
  ],
  'stopwatch.fill': [{ d: 'M10 1h4v2h-4zM18.4 6.2l1.4-1.4 1.4 1.4-1.4 1.4A8.5 8.5 0 1 1 12 4.5a8.4 8.4 0 0 1 6.4 1.7zM11 8v6h2V8z', delik: true }],
  target: [{ daire: [12, 12, 9], cizgi: 1.8 }, { daire: [12, 12, 5], cizgi: 1.8 }, { daire: [12, 12, 1.6] }],
  timer: [{ daire: [12, 13, 8.5], cizgi: 1.8 }, C('M12 9v4.5M10 2.5h4M12 2.5v2')],
  globe: [{ daire: [12, 12, 9], cizgi: 1.6 }, C('M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', 1.4)],
  'arrow.clockwise': [C('M19 12a7 7 0 1 1-2.1-5'), D('M20.5 3.5v6h-6z')],
  'arrow.right': [C('M4 12h15M13 6l6 6-6 6', 2.6)], // Activity Daily kartı ENTER → (Blok 158)
  'play.fill': [D('M7 4.5v15l12.5-7.5z')],
  'chevron.right': [C('M9 5l7 7-7 7', 2.2)],
  'gift.fill': [D('M3 8h18v4H3zM4.5 13h6.5v8H4.5zM13 13h6.5v8H13zM11 8h2v4h-2zM12 7.5C9.5 3 6 4.5 7.5 7.5zM12 7.5c2.5-4.5 6-3 4.5 0z')],
  gift: [C('M3.5 8.5h17v3.5h-17zM5 12v8.5h14V12M12 8.5v12M12 8c-2.5-4-6-2.5-4.3 0M12 8c2.5-4 6-2.5 4.3 0', 1.6)],
  'checkmark.seal.fill': [
    {
      d:
        'M12 1.5l2.4 1.8 3-.1.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.1L12 22.5l-2.4-1.8-3 .1-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .1z' +
        'M7.3 12.4l1.4-1.4 2 2 4.6-4.8 1.4 1.4-6 6.2z',
      delik: true,
    },
  ],
  checkmark: [C('M4.5 12.5l5 5 10-11', 2.2)],
  'exclamationmark.triangle.fill': [{ d: 'M12 2.5L1.5 21h21zM11 9h2v6.5h-2zm0 8h2v2h-2z', delik: true }],
  // ── Achievements ──
  rosette: [{ daire: [12, 9, 6.5], cizgi: 1.6 }, { daire: [12, 9, 3] }, C('M8.5 14.5L6.5 22l5.5-3 5.5 3-2-7.5', 1.6)],
  'lock.fill': [{ d: 'M7 10V7.5a5 5 0 0 1 10 0V10h1.5v12h-13V10zm2.2 0h5.6V7.5a2.8 2.8 0 0 0-5.6 0z', delik: true }],
  'crown.fill': [D('M2.5 7l5 4.5L12 4l4.5 7.5 5-4.5-2 12h-15zM4.5 20.5h15V22h-15z')],
  'bolt.shield.fill': [{ d: 'M12 1.5l8.5 3.2V11c0 5.3-3.5 9.6-8.5 11.5C7 20.6 3.5 16.3 3.5 11V4.7zM13 5l-5 8h3.5l-1 6 5-8H12z', delik: true }],
  infinity: [C('M12 12c-2-3-4-4.5-6-4.5a4.5 4.5 0 0 0 0 9c2 0 4-1.5 6-4.5s4-4.5 6-4.5a4.5 4.5 0 0 1 0 9c-2 0-4-1.5-6-4.5z', 2)],
  'bolt.heart.fill': [{ d: 'M12 21.5S2.5 15.5 2.5 8.8A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 9.5 2.5c0 6.7-9.5 12.7-9.5 12.7zM13 8l-4.2 6H12l-1 4.5 4.2-6H12z', delik: true }],
  'flame.circle.fill': [OYUK('M12 5.5c.7 2.8 3.5 4.2 3.5 7.7a3.5 3.5 0 0 1-7 0c0-1.4.7-2.4 1.4-3.1 0 1.7 1 2.4 1.4 2.4-.7-2.1 0-5.6.7-7z')],
  'shield.lefthalf.filled': [C('M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z', 1.6), D('M12 2v20c-4.6-1.8-8-6-8-11V5z')],
  'shield.fill': [D('M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z')],
  'diamond.fill': [D('M12 2l9 10-9 10-9-10z')],
  // ── Activity kahraman kartı anıtı (Blok 144; iOS `Deed` "chains" runu) ──
  link: [C('M10 14a4 4 0 0 0 5.7 0l3.6-3.6a4 4 0 0 0-5.7-5.7l-1.1 1.1M14 10a4 4 0 0 0-5.7 0l-3.6 3.6a4 4 0 0 0 5.7 5.7l1.1-1.1', 2)],
  'circle.grid.cross.fill': [{ daire: [12, 5, 3] }, { daire: [5, 12, 3] }, { daire: [19, 12, 3] }, { daire: [12, 19, 3] }, { daire: [12, 12, 2.2] }],
  'star.fill': [D('M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8l-6.3 3.6 1.5-7.1-5.4-4.9 7.2-.8z')],
  'star.circle.fill': [OYUK('M12 6l1.7 3.8 4.1.4-3.1 2.8.9 4.1L12 15l-3.6 2.1.9-4.1-3.1-2.8 4.1-.4z')],
  'shippingbox.fill': [{ d: 'M12 2l9 4.5v11L12 22l-9-4.5v-11zM12 4.3L6 7.3l6 3 6-3zM4.8 8.8v7.6l6.3 3.2v-7.6z', delik: true }],
  'person.3.fill': [
    { daire: [12, 7, 3] }, { daire: [5, 9, 2.3] }, { daire: [19, 9, 2.3] },
    D('M6.5 19v-1.5a5.5 5.5 0 0 1 11 0V19zM1 18v-1a4 4 0 0 1 5.3-3.8 7 7 0 0 0-1.6 4.8zM23 18v-1a4 4 0 0 0-5.3-3.8 7 7 0 0 1 1.6 4.8z'),
  ],
  'flag.checkered': [D('M4 2h2v20H4zM7 3h3v3H7zm6 0h3v3h-3zm-3 3h3v3h-3zm6 0h3v3h-3zM7 9h3v3H7zm6 0h3v3h-3z'), C('M7 3h12v9H7', 1)],
  // ── THE TALLY nişanları ──
  'line.diagonal': [C('M5 19L19 5', 2.4)],
  number: [C('M9.5 3l-2 18M16.5 3l-2 18M4 8.5h17M3 15.5h17', 2)],
  'books.vertical.fill': [D('M3 3h4v18H3zM8 3h4v18H8zM13.2 4.2l3.8-1 4.6 17.4-3.8 1z')],
  sum: [C('M18 4H6l6 8-6 8h12', 2.2)],
  'hand.raised.fill': [D('M8 3.5a1.5 1.5 0 0 1 3 0V11h.5V2.5a1.5 1.5 0 0 1 3 0V11h.5V4a1.5 1.5 0 0 1 3 0v9l.6-1.6a1.5 1.5 0 0 1 2.8 1.1L19 19a5 5 0 0 1-4.7 3H11a5 5 0 0 1-5-5V6a1.5 1.5 0 0 1 2 0z')],
  'rectangle.split.3x1.fill': [{ kutu: [2, 5, 6, 14, 1.5] }, { kutu: [9, 5, 6, 14, 1.5] }, { kutu: [16, 5, 6, 14, 1.5] }],
  'square.dashed': [C('M4 4h3M10 4h4M17 4h3v3M20 10v4M20 17v3h-3M14 20h-4M7 20H4v-3M4 14v-4M4 7V4', 1.6)],
  circle: [{ daire: [12, 12, 9], cizgi: 1.8 }],
  // ── Eğitim · LFA mod seçici ──
  gearshape: [{ daire: [12, 12, 3.2], cizgi: 1.8 }, C('M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1', 2)],
  'rectangle.grid.2x2.fill': [{ kutu: [3, 3, 8, 8, 1.5] }, { kutu: [13, 3, 8, 8, 1.5] }, { kutu: [3, 13, 8, 8, 1.5] }, { kutu: [13, 13, 8, 8, 1.5] }],
  'wrench.adjustable.fill': [D('M20.5 6.5l-3 3-3-3 3-3a6 6 0 0 0-7.6 7.5L2.5 18.4a2.1 2.1 0 0 0 3 3l7.4-7.4a6 6 0 0 0 7.6-7.5z')],
  'questionmark.circle.fill': [
    OYUK('M11 15.5h2v2h-2zM12 6.5a3.5 3.5 0 0 1 1.4 6.7c-.3.2-.4.4-.4.8v.5h-2v-.7c0-1 .5-1.8 1.4-2.2a1.5 1.5 0 1 0-1.9-1.6H8.5A3.5 3.5 0 0 1 12 6.5z'),
  ],
};

type Props = { ad: string; boy: number; renk: string };

const KABUK_ADLARI = new Set(['flame.fill', 'bolt.fill', 'trophy.fill', 'chart.line.uptrend.xyaxis', 'info.circle']);

export const IlerlemeIkon: React.FC<Props> = ({ ad, boy, renk }) => {
  if (KABUK_ADLARI.has(ad)) return <SkIkon ad={ad} boy={boy} renk={renk} />;
  const parcalar = GLIFLER[ad];
  if (!parcalar) return <Svg width={boy} height={boy} viewBox="0 0 24 24" />;
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24">
      {parcalar.map((p, i) => {
        const cizgi = p.cizgi
          ? { fill: 'none', stroke: renk, strokeWidth: p.cizgi, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
          : { fill: renk };
        if ('daire' in p) return <Circle key={i} cx={p.daire[0]} cy={p.daire[1]} r={p.daire[2]} {...cizgi} />;
        if ('kutu' in p) {
          const [x, y, w, h, r] = p.kutu;
          return <Rect key={i} x={x} y={y} width={w} height={h} rx={r} {...cizgi} />;
        }
        return <Path key={i} d={p.d} fillRule={p.delik ? 'evenodd' : undefined} {...cizgi} />;
      })}
    </Svg>
  );
};

/** Test: bu dilimin kullandığı her adın bir çizimi var mı. */
export const ikonVarMi = (ad: string): boolean => KABUK_ADLARI.has(ad) || (GLIFLER[ad]?.length ?? 0) > 0;
