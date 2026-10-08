/**
 * TOPLAMA ANI ALTIN PATLAMASI — iOS ebcd7751 `DailyReturnGoldBurst` (Blok 115).
 *
 * iOS "Canvas Stateless Kuralı" birebir: parçacık yapılandırması indeks karmasından
 * (aynı karıştırıcı = `yildizTohumu`), konum SAF zaman fonksiyonundan; kare başına
 * durum yok, döngü yok. Tek ilerleme değeri (0 → 1, 1.4 sn, doğrusal) UI iş
 * parçacığında her parçacığın `cx/cy/opacity`sini hesaplar. Süre dolunca hiçbir şey
 * çizilmez; sahibi (`claimedAt` 1.8 sn sonra temizlenir) bileşeni söker.
 * Şiddet kilometre taşıyla yükselir (gün 28 = ekranı yıkayan yağmur).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useRenk } from '../../ekran/tema';
import { K } from '../../ekran/klasik';
import { yildizTohumu } from '../ilerleme/ortak';
import { PATLAMA_MS, parcacikSayisi } from './kurallar';

const ACircle = Animated.createAnimatedComponent(Circle);

/** iOS `altinParilti` (`Color.swift:769`) — RN paletinde karşılığı yok, kimlik rengi. */
const ALTIN_PARILTI = '#FFF3B0';
const YERCEKIMI = 420;

type Parcacik = { aci: number; hiz: number; yaricap: number; solma: number; renk: string };

const ParcacikCiz: React.FC<{ p: Parcacik; t: SharedValue<number>; ox: number; oy: number; en: number; boy: number }> = ({
  p,
  t,
  ox,
  oy,
  en,
  boy,
}) => {
  const ozellik = useAnimatedProps(() => {
    const sn = (t.value * PATLAMA_MS) / 1000;
    const x = ox + Math.cos(p.aci) * p.hiz * sn;
    const y = oy + Math.sin(p.aci) * p.hiz * sn + (YERCEKIMI * sn * sn) / 2;
    const gorunur = t.value < 1 && y < boy + 10 && x > -10 && x < en + 10;
    return { cx: x, cy: y, opacity: gorunur ? Math.max(0, 1 - t.value) * p.solma : 0 };
  });
  return <ACircle r={p.yaricap} fill={p.renk} animatedProps={ozellik} />;
};

export const AltinPatlamasi: React.FC<{ siddet: number }> = ({ siddet }) => {
  const r = useRenk();
  const [alan, setAlan] = useState<{ en: number; boy: number } | undefined>();
  const t = useSharedValue(0);
  const tonlar = useMemo(
    () => [r('kimlik', K.lfaGold), r('kimlik', K.hFBBF24), r('kimlik', K.lfaAmber), ALTIN_PARILTI],
    [r],
  );
  const parcaciklar = useMemo<Parcacik[]>(() => {
    const hizOlcegi = 0.8 + 0.25 * siddet;
    return Array.from({ length: parcacikSayisi(siddet) }, (_, i) => ({
      aci: 2 * Math.PI * yildizTohumu(i, 1) - (Math.PI / 2) * 3, // yukarı ağırlıklı
      hiz: (110 + 240 * yildizTohumu(i, 2)) * hizOlcegi,
      yaricap: 1.5 + 3 * yildizTohumu(i, 3),
      solma: 0.55 + 0.45 * yildizTohumu(i, 4),
      renk: tonlar[i % tonlar.length],
    }));
  }, [siddet, tonlar]);
  useEffect(() => {
    t.value = withTiming(1, { duration: PATLAMA_MS, easing: Easing.linear });
  }, [t]);

  return (
    <View
      testID="gunluk-donus-patlama"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e: LayoutChangeEvent) => setAlan({ en: e.nativeEvent.layout.width, boy: e.nativeEvent.layout.height })}
    >
      {alan ? (
        <Svg width={alan.en} height={alan.boy}>
          {parcaciklar.map((p, i) => (
            <ParcacikCiz key={i} p={p} t={t} ox={alan.en / 2} oy={alan.boy * 0.55} en={alan.en} boy={alan.boy} />
          ))}
        </Svg>
      ) : null}
    </View>
  );
};
