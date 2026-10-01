/**
 * Lonca glifleri (A-20) — iOS bu ekranlarda SF Symbol kullanır; Android'de
 * SF yok. Kabuğun `SkIkon` kalıbı (24×24 SVG yol) aynen: `bolt.fill` ve
 * `flame.fill` kabuğun kendi yolları (ikinci kopya yazılmaz), gerisi burada.
 * Adlar iOS'un sembol adlarıdır — hangi iOS glifinin karşılığı olduğu okunur.
 * `*.fill` olmayan adlar (iOS'ta çizgi glif) çizgiyle çizilir.
 */
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { SkIkon } from '../../kabuk/SkIkon';

const YOLLAR: Record<string, string> = {
  hourglass: 'M6 2h12v2h-1v3.5L13.5 12 17 16.5V20h1v2H6v-2h1v-3.5L10.5 12 7 7.5V4H6V2zm3 2v2.8l3 3.9 3-3.9V4H9zm3 9.3-3 3.9V20h6v-2.8l-3-3.9z',
  'shield.fill': 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z',
  shield: 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3zm0 2.2 6 2.2V11c0 3.9-2.5 7.4-6 8.9-3.5-1.5-6-5-6-8.9V6.4l6-2.2z',
  'shield.lefthalf.filled': 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3zm0 2.2 6 2.2V11c0 3.9-2.5 7.4-6 8.9V4.2z',
  'crown.fill': 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm2 13h14v2H5z',
  'arrow.up.forward': 'M7 5h12v12h-2V8.4L6.4 19 5 17.6 15.6 7H7V5z',
  'person.badge.plus': 'M9 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 10c4 0 7 2 7 4.5V20H2v-1.5C2 16 5 14 9 14zm9-6h2v3h3v2h-3v3h-2v-3h-3v-2h3V8z',
  sparkles: 'M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2zm8 10 .9 2.1L21 15l-2.1.9L18 18l-.9-2.1L15 15l2.1-.9L18 12z',
  'eye.fill': 'M12 5C6.5 5 2.7 9.2 1.5 12c1.2 2.8 5 7 10.5 7s9.3-4.2 10.5-7C21.3 9.2 17.5 5 12 5zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  'hand.raised.fill': 'M8 4a1.5 1.5 0 0 1 3 0v6h1V2.5a1.5 1.5 0 0 1 3 0V10h1V4.5a1.5 1.5 0 0 1 3 0V14c0 4.4-3 8-7.5 8C7.5 22 5 19 4 16l-1.5-4.5a1.5 1.5 0 0 1 2.8-1L7 13h1V4z',
  'person.3.fill': 'M12 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM5 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm14 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM12 12c3.3 0 6 1.8 6 4v3H6v-3c0-2.2 2.7-4 6-4zm-7 1c.6 0 1.2.1 1.7.2C5.6 14 5 15 5 16v3H1v-2.5C1 14.5 2.8 13 5 13zm14 0c2.2 0 4 1.5 4 3.5V19h-4v-3c0-1-.6-2-1.7-2.8.5-.1 1.1-.2 1.7-.2z',
};

/** iOS çizgi glifleri → dolu glifin yolu, çizgiyle. */
const CIZGI: Record<string, string> = {
  'hand.raised': 'hand.raised.fill',
  'person.3': 'person.3.fill',
};

type Props = { ad: string; boy: number; renk: string; ic?: string };

export const LoncaIkon: React.FC<Props> = ({ ad, boy, renk, ic }) => {
  if (ad === 'bolt.fill' || ad === 'flame.fill') return <SkIkon ad={ad} boy={boy} renk={renk} />;
  if (ad === 'flame.circle.fill') {
    return (
      <Svg width={boy} height={boy} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="11" fill={renk} />
        <Path d="M12 4.5c.8 3 3.8 4.5 3.8 8.3a3.8 3.8 0 0 1-7.6 0c0-1.5.8-2.7 1.5-3.4 0 1.9 1.1 2.7 1.5 2.7-.8-2.3 0-6.1.8-7.6z" fill={ic ?? '#000'} />
      </Svg>
    );
  }
  const cizgi = CIZGI[ad];
  const d = YOLLAR[cizgi ?? ad];
  if (!d) return <Svg width={boy} height={boy} viewBox="0 0 24 24" />;
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24">
      {cizgi ? (
        <Path d={d} fill="none" stroke={renk} strokeWidth={1.6} strokeLinejoin="round" />
      ) : (
        <Path d={d} fill={renk} fillRule="evenodd" />
      )}
    </Svg>
  );
};
