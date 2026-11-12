/**
 * Faz geçişi (Blok 563; iOS `FocusChamberEnvironment` `intensity` 0,7 sn easeInOut).
 *
 * Fazla değişen katmanlar (oda dünyası) her karede yeniden çizilmez: yeni fazın katmanı eskinin üstünde
 * 0,7 sn'de belirir (yerel sürücü), sonra eski bırakılır. Tek React durumu faz listesidir ve YALNIZ faz
 * değişince yazılır (iki kez: geçiş başı ve sonu) — dokunuş frekansında değil (A-5, `usta.test` nöbeti).
 * «motion» kapalı → anında; Reduce Motion → 0,12 sn (`durust`).
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { durust, type HareketKapisi } from './hareket';
import type { LfaFazi } from './faz';
import { SEVIYE_GECIS_SN } from './oda/dunya';

const Belir: React.FC<{ kapi: HareketKapisi; bitti: () => void; children: React.ReactNode }> = ({ kapi, bitti, children }) => {
  const o = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = durust(o, 1, kapi, () =>
      Animated.timing(o, { toValue: 1, duration: SEVIYE_GECIS_SN * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    );
    if (!a) {
      bitti();
      return;
    }
    a.start(({ finished }) => finished && bitti());
    return () => a.stop();
    // Yalnız doğuşta: kapı değişse de başlamış geçiş sürer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Animated.View style={[StyleSheet.absoluteFill, { opacity: o }]}>{children}</Animated.View>;
};

export const FazGecisi: React.FC<{ faz: LfaFazi; kapi: HareketKapisi; testID: string; ciz: (f: LfaFazi) => React.ReactNode }> = ({
  faz, kapi, testID, ciz,
}) => {
  const [fazlar, setFazlar] = useState<LfaFazi[]>([faz]);
  useEffect(() => {
    setFazlar(f => (f[f.length - 1] === faz ? f : [f[f.length - 1], faz]));
  }, [faz]);
  return (
    <View testID={testID} pointerEvents="none" style={StyleSheet.absoluteFill}>
      {fazlar.map((f, i) =>
        i === 0 ? (
          <View key={f} style={StyleSheet.absoluteFill}>{ciz(f)}</View>
        ) : (
          <Belir key={f} kapi={kapi} bitti={() => setFazlar([f])}>{ciz(f)}</Belir>
        ),
      )}
    </View>
  );
};
