/**
 * Piyasa ekranlarının ikonları (A-25) — iOS SF Symbol adlarının Android
 * karşılığı, kabuğun `SkIkon` kuralıyla: pakete varlık eklenmez, yollar kod.
 * Kabuk tablosunda olan (`flame.fill`) oradan; olmayanlar burada. Bilinmeyen
 * ad boş çizer (uydurma yok).
 */
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { SkIkon } from '../kabuk/SkIkon';

const YOLLAR: Record<string, string> = {
  'bolt.slash.fill': 'M13 2 4 14h6l-1 8 3.2-4.3-7.7-7.7L5.9 8.6 3 5.7 4.4 4.3l15.3 15.3-1.4 1.4-3.6-3.6L14 22l1-8h-1.4L18 10h-6l1-8z',
  'arrowtriangle.up.fill': 'M12 5 21 19H3z',
  'arrowtriangle.down.fill': 'M3 5h18l-9 14z',
  xmark: 'M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z',
  'arrow.up.right': 'M9 7h8v8h-2v-4.6l-6.3 6.3-1.4-1.4 6.3-6.3H9z',
  'arrow.down.right': 'M9 17h8V9h-2v4.6L8.7 7.3 7.3 8.7l6.3 6.3H9z',
};

export const PIkon: React.FC<{ ad: string; boy: number; renk: string; daire?: boolean }> = ({ ad, boy, renk, daire }) => {
  if (ad === 'flame.fill') return <SkIkon ad={ad} boy={boy} renk={renk} />;
  const d = YOLLAR[ad];
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24">
      {daire ? <Circle cx="12" cy="12" r="10" fill={renk} opacity={0.2} /> : null}
      {d ? <Path d={d} fill={renk} /> : null}
    </Svg>
  );
};
