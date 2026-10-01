/**
 * Mağaza ikonları (A-16) — iOS SF Symbol adlarının yol karşılığı (A-10
 * `SkIkon` deseni: pakete varlık eklenmez, yollar koddur). Bilinmeyen ad
 * boş çizer — uydurma glif yok.
 */
import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

const YOLLAR: Record<string, string> = {
  'crown.fill': 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm2 13h14v2H5v-2z',
  'checkmark.seal.fill':
    'M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2L12 2zm-1.2 13.2 5.6-5.6-1.4-1.4-4.2 4.2-2-2-1.4 1.4 3.4 3.4z',
  'checkmark.circle.fill': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2L6.6 12l1.4-1.4 2.8 2.8 5.2-5.2L17.4 9.6l-6.6 6.6z',
  'gift.fill': 'M4 9h16v4H4V9zm1 5h6v7H5v-7zm8 0h6v7h-6v-7zM12 9c-1-3-5-5-6-3s3 3 6 3zm0 0c1-3 5-5 6-3s-3 3-6 3z',
  calendar: 'M6 3h2v2h8V3h2v2h2v16H4V5h2V3zm-0 6v10h12V9H6z',
  'chevron.right': 'M9 5l7 7-7 7-1.4-1.4L13.2 12 7.6 6.4 9 5z',
  sparkles: 'M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6L10 3zm8 9l.8 2.2L21 15l-2.2.8L18 18l-.8-2.2L15 15l2.2-.8L18 12z',
  'book.closed.fill': 'M6 3h12v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 2v12h9V5H7z',
  hourglass: 'M6 2h12v5l-4 5 4 5v5H6v-5l4-5-4-5V2zm2 2v2.3L12 11l4-4.7V4H8z',
  'exclamationmark.triangle.fill': 'M12 3l10 18H2L12 3zm-1 6v6h2V9h-2zm0 8v2h2v-2h-2z',
  gearshape: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.5 4l2-1.6-2-3.4-2.4.8a7 7 0 0 0-1.7-1L16 4h-4l-.4 2.8a7 7 0 0 0-1.7 1L7.5 7 5.5 10.4l2 1.6a7 7 0 0 0 0 2l-2 1.6 2 3.4 2.4-.8a7 7 0 0 0 1.7 1L12 22h4l.4-2.8a7 7 0 0 0 1.7-1l2.4.8 2-3.4-2-1.6a7 7 0 0 0 0-2z',
  infinity: 'M7 8a4 4 0 1 0 0 8c2 0 3.5-2 5-4 1.5 2 3 4 5 4a4 4 0 1 0 0-8c-2 0-3.5 2-5 4-1.5-2-3-4-5-4zm0 2c1 0 2 1 3.4 2C9 13 8 14 7 14a2 2 0 1 1 0-4zm10 0a2 2 0 1 1 0 4c-1 0-2-1-3.4-2 1.4-1 2.4-2 3.4-2z',
  'checkmark.shield.fill': 'M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zm-1.2 13.2 5.6-5.6-1.4-1.4-4.2 4.2-2-2-1.4 1.4 3.4 3.4z',
  'bolt.fill': 'M13 2 4 14h6l-1 8 9-12h-6l1-8z',
  'arrow.clockwise': 'M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-1.8-4.2L14 10h6V4l-2.4 2.4A8 8 0 0 0 12 4z',
};

type Props = { ad: string; boy: number; renk: string };

export const MIkon: React.FC<Props> = ({ ad, boy, renk }) => {
  if (ad === 'info.circle') {
    return (
      <Svg width={boy} height={boy} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="9" stroke={renk} strokeWidth="1.5" fill="none" />
        <Path d="M11 10h2v7h-2zm0-3h2v2h-2z" fill={renk} />
      </Svg>
    );
  }
  const d = YOLLAR[ad];
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24">
      {d ? <Path d={d} fill={renk} /> : null}
    </Svg>
  );
};
