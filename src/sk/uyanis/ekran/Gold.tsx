/**
 * GOLD (A-8) — iOS `SKUyanisGold.swift`: çip (şeridin altında sağda) + uçan
 * gold (sonuç kartından çipe). Sayı yalnız SUNUCUDAN (`/users/:id/items`,
 * önbelleksiz); istemci gold hesaplamaz. Okunamazsa çip ÇİZİLMEZ.
 * Uçan gold: 700 ms bekler, kanonun tören temposuyla (0,9 sn) uçar, inince
 * tık + 16 kıvılcım (prototip `FlyingGold`).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { skT } from '../../kabuk/dil';
import { servisler, useUyanisServis } from '../servis/servisler';
import { tamSayi } from '../cekirdek/bicim';
import { seciliParaDili } from '../../para/sanalDolar';
import { fx } from '../../fx/fx';
import { UYazi, r } from './parcalar';

export type Kutu = { x: number; y: number; w: number; h: number };

export const GoldSayaci: React.FC<{ cerceve: (k: Kutu) => void }> = ({ cerceve }) => {
  const c = r();
  const gold = useUyanisServis(s => s.gold);
  const ref = useRef<View>(null);
  if (gold == null || gold <= 0) return null;
  return (
    <View
      ref={ref}
      onLayout={() => ref.current?.measureInWindow((x, y, w, h) => cerceve({ x, y, w, h }))}
      style={[s.cip, { backgroundColor: c.kart, borderColor: c.soluk }]}
      accessible
      accessibilityLabel={`${tamSayi(gold, seciliParaDili())} ${skT('sk.birim.gold', 'gold')}`}
    >
      <UYazi rol="satirMetni" renk={c.metin} mono tekSatir>{`${tamSayi(gold, seciliParaDili())} ${skT('sk.birim.gold', 'gold')}`}</UYazi>
      <SkBilgiDugmesi kimlik="bar.gold" />
    </View>
  );
};

const BEKLEME_MS = 700;
const UCUS_MS = 900;

export const UcanGold: React.FC<{ kalkis: Kutu | null; hedef: Kutu | null; koken: { x: number; y: number } }> = ({ kalkis, hedef, koken }) => {
  const c = r();
  const ucan = useUyanisServis(s => s.ucan);
  const v = useRef(new Animated.Value(0)).current;
  const gorunur = useRef(new Animated.Value(0)).current;
  const hazir = ucan != null && kalkis != null && hedef != null && kalkis.w > 0 && hedef.w > 0;
  useEffect(() => {
    if (!hazir || !hedef) return;
    v.setValue(0);
    gorunur.setValue(0);
    const t = setTimeout(() => {
      gorunur.setValue(1);
      Animated.timing(v, { toValue: 1, duration: UCUS_MS, easing: Easing.bezier(0.25, 0.1, 0.25, 1), useNativeDriver: true }).start(({ finished }) => {
        if (!finished) return;
        fx.ses('tick', { kazanc: 0.5, perde: 1.4 });
        fx.yay('spark', { x: hedef.x + hedef.w / 2, y: hedef.y + hedef.h / 2 }, 16, 0.8);
        servisler.ucusBitti();
      });
    }, BEKLEME_MS);
    return () => clearTimeout(t);
  }, [hazir, ucan, hedef, v, gorunur]);
  if (!hazir || !kalkis || !hedef) return null;
  const x0 = kalkis.x + kalkis.w / 2 - koken.x, y0 = kalkis.y + kalkis.h / 2 - koken.y;
  const x1 = hedef.x + hedef.w / 2 - koken.x, y1 = hedef.y + hedef.h / 2 - koken.y;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      style={[
        s.ucan,
        {
          backgroundColor: c.vurgu,
          opacity: gorunur,
          transform: [
            { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [x0 - 40, x1 - 40] }) },
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [y0 - 9, y1 - 9] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }) },
          ],
        },
      ]}
    >
      <UYazi rol="rozet" renk={c.vurguUstu} tekSatir>{`+${ucan} ${skT('sk.birim.gold', 'gold')}`}</UYazi>
    </Animated.View>
  );
};

const s = StyleSheet.create({
  cip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 2, borderWidth: 1 },
  ucan: { position: 'absolute', left: 0, top: 0, width: 80, height: 18, borderRadius: 2, alignItems: 'center', justifyContent: 'center' },
});
