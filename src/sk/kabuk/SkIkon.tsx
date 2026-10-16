/**
 * Kabuk ikonları (A-10) — iOS SF Symbol adlarının Android karşılığı.
 * Pakete yeni VARLIK eklenmez (Reader 2026-09-21); yollar koddur.
 * Sözleşmedeki SF adı → burada bir yol. Bilinmeyen ad boş çizer (uydurma yok).
 */
import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

const YOLLAR: Record<string, string> = {
  // alt navigatör (SKDunya.ikon)
  'gamecontroller.fill': 'M7 6h10a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5h-1l-2-2h-4l-2 2H7a5 5 0 0 1-5-5v-2a5 5 0 0 1 5-5zm1 3v2H6v2h2v2h2v-2h2v-2h-2V9H8zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 3a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  'trophy.fill': 'M7 3h10v2h3v3a4 4 0 0 1-3.5 4 5 5 0 0 1-2.5 2.9V17h3v2H7v-2h3v-2.1A5 5 0 0 1 7.5 12 4 4 0 0 1 4 8V5h3V3zm-1 4v1a2 2 0 0 0 1 1.7V7H6zm12 0h-1v2.7A2 2 0 0 0 18 8V7z',
  'graduationcap.fill': 'M12 3 1 8l11 5 9-4.1V15h2V8L12 3zm-7 9.5V16c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.5l-7 3.2-7-3.2z',
  'keyboard.fill': 'M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm2 3v2h2V9H5zm4 0v2h2V9H9zm4 0v2h2V9h-2zm4 0v2h2V9h-2zM5 13v2h2v-2H5zm4 0v2h6v-2H9zm8 0v2h2v-2h-2z',
  'bolt.fill': 'M13 2 4 14h6l-1 8 9-12h-6l1-8z',
  'chart.line.uptrend.xyaxis': 'M3 3v18h18v-2H5V3H3zm15.3 4-4.3 4.3-3-3L6 13.3 7.4 14.7 11 11l3 3 5.7-5.7L18.3 7z',
  // üst çubuk
  'line.3.horizontal': 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  'bell.fill': 'M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zm-2 15a2 2 0 0 0 4 0h-4z',
  'bubble.left': 'M4 5h16v11H9l-5 4V5zm2 2v8.2L8.3 14H18V7H6z',
  'flame.fill': 'M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2.5 1.5 3.5 2 3.5-1-3 0-8 1-10z',
  'info.circle': '',
  // Ayarlar › Feedback (iOS `Settings.swift`, Blok 79)
  'speaker.wave.2.fill': 'M3 9h4l5-4v14l-5-4H3V9zm12.5-.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2l1.4-1.4zm2.9-2.9a9 9 0 0 1 0 12.8L17 17a7 7 0 0 0 0-10l1.4-1.4z',
  'speaker.slash.fill': 'M3 9h4l5-4v14l-5-4H3V9zm-.7-5.3 1.4-1.4 18 18-1.4 1.4-18-18z',
  'iphone.radiowaves.left.and.right': 'M9 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v13h4V5h-4zm8.5 3.5 1.4-1.4a7 7 0 0 1 0 9.8l-1.4-1.4a5 5 0 0 0 0-7zm-13 0a5 5 0 0 0 0 7l-1.4 1.4a7 7 0 0 1 0-9.8l1.4 1.4z',
  // cüzdan geçmişi boş hâli (iOS 363 `emptyState` `tray`; RN Blok 364 L2): kontur = dış saat yönü, iki iç oyuk ters yön
  tray: 'M5 4h14l3 9v7H2v-7zM6.3 5.8 4.3 12h4.2v2.5h7V12h4.2l-2-6.2zM3.8 13.8v4.4h16.4v-4.4h-2.9v2.5H6.7v-2.5z',
  'iphone.slash': 'M9 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v13h4V5h-4zM3.3 4.7l1.4-1.4 16 16-1.4 1.4-16-16z',
};

type Props = { ad: string; boy: number; renk: string };

export const SkIkon: React.FC<Props> = ({ ad, boy, renk }) => {
  if (ad === 'info.circle') {
    return (
      <Svg width={boy} height={boy} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="9" stroke={renk} strokeWidth="1.5" fill="none" />
        <Path d="M11 10h2v7h-2zm0-3h2v2h-2z" fill={renk} />
      </Svg>
    );
  }
  const d = YOLLAR[ad];
  if (!d) return <Svg width={boy} height={boy} viewBox="0 0 24 24" />;
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24">
      <Path d={d} fill={renk} />
    </Svg>
  );
};
