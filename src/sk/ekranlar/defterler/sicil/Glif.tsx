/**
 * SICIL + PROOF SKINS glifleri — iOS `Image(systemName:)` adlarının Android
 * karşılığı (A-17). `kabuk/SkIkon` yalnız kabuğun dokuz adını taşıyor ve o
 * dosya bu hattın değil; bu iki ekranın on bir adı burada YOL olarak durur
 * (pakete varlık eklenmez — Reader 2026-09-21). Bilinmeyen ad boş çizer.
 *
 * `kutu` SF adı değildir: iOS `Image("item-default")` varlığının yerine
 * (RN pakette eşya görseli yok) nötr bir kutu çizgisi.
 */
import React from 'react';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';

/** 12 köşeli mühür (iOS `seal`): dış/iç yarıçap dönüşümlü. */
const muhurNoktalari = (() => {
  const n: string[] = [];
  for (let i = 0; i < 24; i++) {
    const r = i % 2 === 0 ? 10 : 8.4;
    const a = (Math.PI * i) / 12 - Math.PI / 2;
    n.push(`${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return n.join(' ');
})();

const yildizNoktalari = (() => {
  const n: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10 : 4.2;
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    n.push(`${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return n.join(' ');
})();

type Cizim = { dolu?: string; cizgi?: string[] };

const CIZIMLER: Record<string, Cizim> = {
  link: {
    cizgi: ['M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1', 'M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1'],
  },
  'chart.bar.fill': { dolu: 'M4 13h4v7H4zM10 8h4v12h-4zM16 4h4v16h-4z' },
  'figure.walk.arrival': {
    dolu: 'M8 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
    cizgi: ['M15 3h5v18h-5', 'M8 8v6l2 6', 'M8 10l3 2', 'M8 10l-3 2', 'M8 14l-2 6'],
  },
  'square.stack': { cizgi: ['M8 8h12v12H8z', 'M4 16V4h12'] },
  'calendar.badge.checkmark': { cizgi: ['M4 6h14v14H4z', 'M8 3v4', 'M14 3v4', 'M4 10h14', 'M13 16l2 2 4-4'] },
  flame: { cizgi: ['M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2.5 1.5 3.5 2 3.5-1-3 0-8 1-10z'] },
  'arrow.up.right': { cizgi: ['M7 17L17 7', 'M9 7h8v8'] },
  kutu: { cizgi: ['M12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M4 7.5l8 4.5 8-4.5', 'M12 12v9'] },
};

type Props = { ad: string; boy: number; renk: string; testID?: string };

export const Glif: React.FC<Props> = ({ ad, boy, renk, testID }) => {
  const ortak = { width: boy, height: boy, viewBox: '0 0 24 24', testID } as const;
  if (ad === 'circle.dashed') {
    return (
      <Svg {...ortak}>
        <Circle cx="12" cy="12" r="9" stroke={renk} strokeWidth={2} strokeDasharray="3 3" fill="none" />
      </Svg>
    );
  }
  if (ad === 'seal.fill' || ad === 'seal') {
    const dolu = ad === 'seal.fill';
    return (
      <Svg {...ortak}>
        <Polygon
          points={muhurNoktalari}
          fill={dolu ? renk : 'none'}
          stroke={dolu ? 'none' : renk}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  if (ad === 'star.fill') {
    return (
      <Svg {...ortak}>
        <Polygon points={yildizNoktalari} fill={renk} />
      </Svg>
    );
  }
  const c = CIZIMLER[ad];
  if (!c) return <Svg {...ortak} />;
  return (
    <Svg {...ortak}>
      {c.dolu ? <Path d={c.dolu} fill={renk} /> : null}
      {(c.cizgi ?? []).map(d => (
        <Path key={d} d={d} stroke={renk} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
    </Svg>
  );
};
