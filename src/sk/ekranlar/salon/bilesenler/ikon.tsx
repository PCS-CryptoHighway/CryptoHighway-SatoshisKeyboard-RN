/**
 * Salonun SF Symbol karşılıkları (A-21) — `SkIkon` deseni, kendi klasöründe
 * (kabuğun tablosuna yazılmaz). 24×24 görünüm kutusu, tek yol, dolgu rengi.
 */
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

const YOLLAR = {
  /** square.stack.3d.down.forward */
  yigin: 'M4 4h12v2H6v10H4V4zm4 4h12v12H8V8zm2 2v8h8v-8h-8z',
  /** diamond */
  elmas: 'M12 2 22 12 12 22 2 12 12 2zm0 3L5 12l7 7 7-7-7-7z',
  /** lock.fill */
  kilit: 'M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V8a3 3 0 0 0-6 0v2z',
  /** plus */
  arti: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5z',
  /** star.fill */
  yildiz: 'M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8L12 2z',
  /** plus.rectangle.on.rectangle */
  slot: 'M4 6h12v2H6v10H4V6zm4 4h12v10H8V10zm5 2v2h-2v2h2v2h2v-2h2v-2h-2v-2h-2z',
  /** checkmark.seal.fill */
  muhur: 'M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2L12 2zm-1.2 13.4 5.6-5.6-1.4-1.4-4.2 4.2-2-2-1.4 1.4 3.4 3.4z',
  /** xmark */
  carpi: 'M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4L12 13.4 6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5z',
} as const;

export type SalonIkonAdi = keyof typeof YOLLAR | 'daire' | 'daireTik';

export const SalonIkon: React.FC<{ ad: SalonIkonAdi; boy: number; renk: string }> = ({ ad, boy, renk }) => {
  if (ad === 'daire' || ad === 'daireTik') {
    return (
      <Svg width={boy} height={boy} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="9.5" stroke={renk} strokeWidth="1.6" fill={ad === 'daireTik' ? renk : 'none'} />
        {ad === 'daireTik' ? <Path d="m10.5 15.6-3.6-3.6 1.4-1.4 2.2 2.2 5.2-5.2 1.4 1.4-6.6 6.6z" fill="#020E14" /> : null}
      </Svg>
    );
  }
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24">
      <Path d={YOLLAR[ad]} fill={renk} />
    </Svg>
  );
};
