/**
 * A-15 · Bildirim konusu ikonları (iOS SF Symbols: gearshape.fill · bag.fill ·
 * arrow.left.arrow.right · megaphone.fill · person.2.fill). Kabuğun `SkIkon`
 * tablosunda yoklar ve o dosya bu dilimin değil; 24'lük düz yollar burada.
 * Durum taşırlar: açıkken vurgu, kapalıyken %40 (iOS `brand.opacity(0.4)`).
 */
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const YOLLAR: Record<string, string> = {
  SYSTEM:
    'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10.6 2h2.8l.5 2.6 1.6.7 2.2-1.5 2 2-1.5 2.2.7 1.6 2.6.5v2.8l-2.6.5-.7 1.6 1.5 2.2-2 2-2.2-1.5-1.6.7-.5 2.6h-2.8l-.5-2.6-1.6-.7-2.2 1.5-2-2 1.5-2.2-.7-1.6L2 13.4v-2.8l2.6-.5.7-1.6-1.5-2.2 2-2 2.2 1.5 1.6-.7z',
  MARKETPLACE: 'M8 7V6a4 4 0 0 1 8 0v1h3l1 14H4L5 7h3zm2 0h4V6a2 2 0 0 0-4 0v1z',
  TRADE: 'M7 4 2 8.5 7 13v-3.5h9v-2H7V4zm10 7v3.5H8v2h9V20l5-4.5L17 11z',
  MARKETING: 'M3 10v4h3l6 4V6L6 10H3zm11-2.5v9c2-1 3-2.7 3-4.5s-1-3.5-3-4.5zM18 4v2.2c2.4 1.3 4 3.6 4 5.8s-1.6 4.5-4 5.8V20c3.5-1.5 6-4.6 6-8s-2.5-6.5-6-8z',
  SOCIAL: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm7 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1 20c0-3.3 3.6-6 8-6s8 2.7 8 6v1H1v-1zm17 1v-1c0-1.8-.8-3.4-2.1-4.6 3.6.2 6.1 2.2 6.1 4.6v1h-4z',
};

export const KonuIkonu: React.FC<{ konu: string; renk: string; acik: boolean }> = ({ konu, renk, acik }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" opacity={acik ? 1 : 0.4}>
    {YOLLAR[konu] ? <Path d={YOLLAR[konu]} fill={renk} /> : null}
  </Svg>
);
