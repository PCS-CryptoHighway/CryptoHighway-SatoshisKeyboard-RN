/**
 * Faz katmanları (Blok 563; iOS `FocusChamberEnvironment` `intensity` 0,7 sn easeInOut).
 *
 * Faza bağlı katmanlar (odanın tabanı, imza ışığı, vinyet) dört fazın her biri için BİR KEZ çizilir ve
 * bağlı kalır; faz değişince yalnız opaklıkları yerel sürücüde 0,7 sn çapraz geçer. Dokunurken faz sık
 * değişir (aktif ↔ ULTI penceresi); her değişimde katman bağlamak emülatörde 40 dokunuşta janky
 * %20–80 veriyordu (taban %14). React durumu YOK (A-5, `usta.test` nöbeti); opaklığı sıfır katmanı
 * Android çizmez. «motion» kapalı → anında; Reduce Motion → 0,12 sn (`durust`).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { durust, type HareketKapisi } from './hareket';
import type { LfaFazi } from './faz';
import { SEVIYE_GECIS_SN } from './oda/dunya';

export const FAZLAR: readonly LfaFazi[] = ['idle', 'active', 'ultimate', 'omegatsu'];

export const FazKatmanlari: React.FC<{ faz: LfaFazi; kapi: HareketKapisi; testID: string; ciz: (f: LfaFazi) => React.ReactNode }> = ({
  faz, kapi, testID, ciz,
}) => {
  const o = useRef(Object.fromEntries(FAZLAR.map(f => [f, new Animated.Value(f === faz ? 1 : 0)])) as Record<LfaFazi, Animated.Value>).current;
  const kapiRef = useRef(kapi);
  kapiRef.current = kapi;

  useEffect(() => {
    const parca = FAZLAR.map(f =>
      durust(o[f], f === faz ? 1 : 0, kapiRef.current, () =>
        Animated.timing(o[f], { toValue: f === faz ? 1 : 0, duration: SEVIYE_GECIS_SN * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ),
    ).filter((x): x is Animated.CompositeAnimation => x !== null);
    const a = Animated.parallel(parca);
    a.start();
    return () => a.stop();
  }, [faz, o]);

  return (
    <View testID={testID} pointerEvents="none" style={StyleSheet.absoluteFill}>
      {FAZLAR.map(f => (
        <Animated.View key={f} testID={`${testID}-${f}`} style={[StyleSheet.absoluteFill, { opacity: o[f] }]}>
          {ciz(f)}
        </Animated.View>
      ))}
    </View>
  );
};
