/**
 * Bonding curve yolu (A-25; iOS `SKBaglanmaEgrisi`).
 *
 * Yatay eksen toplanan sanal $ (0 → mezuniyet eşiği), dikey eksen fiyat. Yol
 * YALNIZ GERÇEK işlemlerden: sunucunun şeridi (`tape`, son 60) ve eğrinin
 * bugünkü noktası (`curve.raisedUsd`, `curve.priceUsd`). Eğrinin formülü
 * istemcide YOK — geçmiş noktalar bugünden GERİYE, her işlemin kendi
 * tutarıyla yürünerek bulunur (toplama/çıkarma, kural değil). Kare saati yok.
 */
import React, { useMemo, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { useTema } from '../tema';
import { durumKucuk } from './parcalar';
import type { Egri, EnstrumanDurumu, LansmanIslemi, TokenDurumu } from './tipler';

/** (toplanan $, fiyat) noktaları, eskiden yeniye; sonuncusu eğrinin bugünü. */
export const egriNoktalari = (egri: Egri, serit: LansmanIslemi[]): { x: number; y: number }[] => {
  let toplanan = egri.raisedUsd;
  const ters = [{ x: toplanan, y: egri.priceUsd }];
  for (let i = serit.length - 1; i >= 0; i--) {
    const islem = serit[i];
    toplanan -= islem.side === 'buy' ? islem.quoteUsd : -islem.quoteUsd;
    toplanan = Math.max(0, toplanan);
    ters.push({ x: toplanan, y: islem.price });
  }
  return ters.reverse();
};

type Props = { egri: Egri; serit: LansmanIslemi[]; durum: TokenDurumu | EnstrumanDurumu; yukseklik: number };

export const BaglanmaEgrisi: React.FC<Props> = ({ egri, serit, durum, yukseklik }) => {
  const t = useTema();
  const [genislik, setGenislik] = useState(0);
  const d = durumKucuk(durum);
  const renk = d === 'graduated' ? t.renk.veri : d === 'rugged' || d === 'dumping' ? t.renk.zarar : t.renk.vurgu;
  const n = useMemo(() => egriNoktalari(egri, serit), [egri, serit]);

  const cizim = useMemo(() => {
    const w = genislik;
    const h = yukseklik;
    if (w <= 8 || h <= 8) return null;
    const hedef = Math.max(egri.graduationUsd, egri.raisedUsd, 1e-9);
    const enY = Math.min(...n.map(p => p.y), egri.priceUsd);
    const ustY = Math.max(...n.map(p => p.y), egri.priceUsd);
    const aralik = Math.max(ustY - enY, Math.max(Math.abs(ustY), 1e-9) * 0.2);
    const pay = 6;
    const X = (v: number) => pay + (v / hedef) * (w - pay * 2);
    const Y = (v: number) => h - pay - ((v - enY) / aralik) * (h - pay * 2);
    const yol = n.map((p, i) => `${i === 0 ? 'M' : 'L'}${X(p.x).toFixed(2)} ${Y(p.y).toFixed(2)}`).join(' ');
    return {
      esikX: X(hedef),
      doluGen: Math.max(0, X(egri.raisedUsd) - pay),
      yol: n.length >= 2 ? yol : null,
      son: { x: X(egri.raisedUsd), y: Y(egri.priceUsd) },
      pay,
      h,
    };
  }, [genislik, yukseklik, egri, n]);

  return (
    <View
      testID="sk-piyasa-egri"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: yukseklik }}
      onLayout={(e: LayoutChangeEvent) => setGenislik(e.nativeEvent.layout.width)}
    >
      {cizim ? (
        <Svg width={genislik} height={yukseklik}>
          <Rect x={cizim.pay} y={cizim.pay} width={cizim.doluGen} height={cizim.h - cizim.pay * 2} fill={renk} opacity={0.08} />
          <Line
            x1={cizim.esikX}
            y1={cizim.pay}
            x2={cizim.esikX}
            y2={cizim.h - cizim.pay}
            stroke={t.renk.soluk}
            strokeOpacity={0.5}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          {cizim.yol ? <Path d={cizim.yol} stroke={renk} strokeWidth={2} strokeLinejoin="round" fill="none" /> : null}
          <Circle cx={cizim.son.x} cy={cizim.son.y} r={3.5} fill={renk} />
        </Svg>
      ) : null}
    </View>
  );
};
