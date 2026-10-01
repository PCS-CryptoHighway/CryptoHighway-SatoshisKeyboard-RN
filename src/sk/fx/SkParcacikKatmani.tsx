/**
 * Parçacık çizicisi (A-8) — iOS `SKParcacikKatmani` karşılığı, SVG ile.
 *
 * Saat YALNIZ havuz doluyken akar (`requestAnimationFrame`); boşken kare yok.
 * Dokunuşu yutmaz (`pointerEvents="none"`). Koordinatlar pencere koordinatıdır;
 * katman kendi pencere başlangıcını ölçüp çıkarır.
 *
 * ⚠ SAPMA (yazılı): iOS köz/kıvılcımda `shadow` filtresi (bulanık parıltı)
 *   kullanır. SVG'de kare başına bulanık filtre pahalı ve Android'de ölçülmedi;
 *   parıltı ÇİZİLMEZ, renk ve opaklık birebir. Skia kararı (A-5) gelirse
 *   yalnız bu dosya değişir (`fx.ts` başlığı).
 */
import React, { useEffect, useReducer, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { BOYA, havuz, kalanOran, type Parcacik } from './parcacik';

const ciz = (p: Parcacik, i: number) => {
  const k = kalanOran(p);
  switch (p.tur) {
    case 'ember':
      return (
        <Circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.boy}
          fill={k > BOYA.kozEsik ? BOYA.kozSicak : BOYA.kozSoguk}
          opacity={k * (BOYA.kozOpaklikTaban + havuz.rastgele() * BOYA.kozOpaklikOynak)}
        />
      );
    case 'spark':
      return (
        <Line
          key={i}
          x1={p.x}
          y1={p.y}
          x2={p.x - p.vx * BOYA.kivilcimIz}
          y2={p.y - p.vy * BOYA.kivilcimIz}
          stroke={BOYA.kivilcim}
          strokeWidth={p.boy}
          opacity={k}
        />
      );
    case 'keycap': {
      const s = p.boy;
      return (
        <G key={i} opacity={Math.min(1, k * BOYA.tusOpaklikCarpani)} transform={`translate(${p.x} ${p.y}) rotate(${(p.aci * 180) / Math.PI})`}>
          <Rect x={-s / 2} y={-s / 2} width={s} height={s} rx={BOYA.tusKose} fill={BOYA.tusZemin} stroke={BOYA.tusKenar} strokeWidth={BOYA.tusKenarKalinlik} />
          <SvgText x={0} y={s * 0.2} fontSize={Math.round(s * BOYA.tusHarfOrani)} fontWeight="700" fontFamily="monospace" fill={BOYA.tusHarf} textAnchor="middle">
            {p.karakter}
          </SvgText>
        </G>
      );
    }
    case 'steam': {
      const r = p.boy * (BOYA.buharTaban - k * BOYA.buharCarpan);
      return <Circle key={i} cx={p.x} cy={p.y} r={Math.max(0, r)} fill={BOYA.buhar} opacity={k * BOYA.buharOpaklik} />;
    }
  }
};

export const SkParcacikKatmani: React.FC = () => {
  const [, yenile] = useReducer((n: number) => n + 1, 0);
  const koken = useRef({ x: 0, y: 0 });
  const kap = useRef<View>(null);

  useEffect(() => {
    let kare: number | null = null;
    const dongu = (an: number) => {
      havuz.ilerle(an);
      yenile();
      kare = havuz.akiyor ? requestAnimationFrame(dongu) : null;
    };
    const baslat = (akiyor: boolean) => {
      if (akiyor && kare == null) kare = requestAnimationFrame(dongu);
    };
    const coz = havuz.abone(baslat);
    baslat(havuz.akiyor);
    return () => {
      coz();
      if (kare != null) cancelAnimationFrame(kare);
    };
  }, []);

  return (
    <View
      ref={kap}
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={() => kap.current?.measureInWindow((x, y) => (koken.current = { x, y }))}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {havuz.parcaciklar.length > 0 && (
        <Svg style={StyleSheet.absoluteFill}>
          <G transform={`translate(${-koken.current.x} ${-koken.current.y})`}>{havuz.parcaciklar.map(ciz)}</G>
        </Svg>
      )}
    </View>
  );
};
