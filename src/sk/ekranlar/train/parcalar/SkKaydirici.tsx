/**
 * TRAIN · kaydırıcı + adım satırı (R-F · H).
 *  · `SkKaydirici` — iOS `SKKaldiracKaydirici` + `SKP08Saf` saf kuralları: dokunuş oranı → adımlı değer (bölünmeyen
 *    adımda son TAM adım), sürükleme yalnız YATAY BASKINSA (dikey sayfa kaydırmasına kalır), dokunuş tek karar,
 *    erişim artır/azalt bir adım. Erişim adı ve değeri ÇAĞIRANDAN (P10 K19: bileşen kendi sözünü söylemez).
 *  · `SkAdimSatiri` — iOS `SKKalipTpSlTur.katSatiri`: etiket (soluk) · − · değer (büyük değer, çağıranın rengi) · +;
 *    uç değerde tuş kapalı; tek haptik seçim değişimi (535-a d1: çift titreşim yok). Değer metni çağırandan.
 */
import React from 'react';
import { PanResponder, StyleSheet, View, type AccessibilityActionEvent } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { renkCozucu, useSkTemaAdi } from '../../../ekran/tema';
import { SkAksiyonTusu } from '../../../ekran/SkYuzey';
import { KILITLI_OPAKLIK } from './SkSegmentSecici';

// ── Saf kurallar (iOS SKP08Saf) ──────────────────────────────────────────

/** Dokunuş oranı → adımlı değer (min … max); bozuk aralıkta `null`. */
export const kaydiriciDegeri = (oran: number, min: number, max: number, adim: number): number | null => {
  if (!Number.isFinite(oran) || min > max || adim <= 0) return null;
  const o = Math.max(0, Math.min(1, oran));
  const n = Math.round((o * (max - min)) / adim);
  return min + Math.min(n, Math.floor((max - min) / adim)) * adim;
};
/** Değer → kaydırıcı oranı [0, 1]. */
export const kaydiriciOrani = (l: number, min: number, max: number): number => (max > min ? Math.max(0, Math.min(1, (l - min) / (max - min))) : 0);
/** Sürükleme kaydırıcıya ancak yatay baskınsa düşer; dikey ve eşit hareket sayfaya kalır. */
export const yatayBaskin = (dx: number, dy: number): boolean => Number.isFinite(dx) && Number.isFinite(dy) && Math.abs(dx) > Math.abs(dy);
/** Erişim artır/azalt: bir adım, aralıkta kalır. */
export const adimla = (l: number, yon: 1 | -1, min: number, max: number, adim: number): number => Math.max(min, Math.min(max, l + yon * adim));

// ── Kaydırıcı ────────────────────────────────────────────────────────────

const RAY = 4;
/** Adım tuşunun glifi (iOS SF `minus`/`plus`): sayı değil, tuş işareti — `sayi_bicim` izinli tek yer. */
const EKSI = '−';
const ARTI = '+';
const TOPUZ = 20;

export const SkKaydirici: React.FC<{
  deger: number; min: number; max: number; adim: number; acik?: boolean;
  erisimEtiketi: string; erisimDegeri: string;
  degisiyor: (d: number) => void; birakildi: (d: number) => void; testID?: string;
}> = ({ deger, min, max, adim, acik = true, erisimEtiketi, erisimDegeri, degisiyor, birakildi, testID }) => {
  const r = renkCozucu(useSkTemaAdi());
  const [w, setW] = React.useState(0);
  const son = React.useRef<number | null>(null);
  const bas = React.useRef(0);
  const g = React.useRef({ w, min, max, adim, acik, degisiyor, birakildi });
  g.current = { w, min, max, adim, acik, degisiyor, birakildi };
  const pan = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => g.current.acik,
    onMoveShouldSetPanResponder: (_e, s) => g.current.acik && yatayBaskin(s.dx, s.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => { bas.current = e.nativeEvent.locationX; son.current = null; },
    onPanResponderMove: (_e, s) => {
      const c = g.current;
      if (c.w <= 0 || !yatayBaskin(s.dx, s.dy)) return;
      const l = kaydiriciDegeri((bas.current + s.dx) / c.w, c.min, c.max, c.adim);
      if (l === null || l === son.current) return;
      son.current = l;
      his('light');
      c.degisiyor(l);
    },
    onPanResponderRelease: () => {
      const c = g.current;
      if (son.current !== null) {
        c.birakildi(son.current);
      } else if (c.w > 0) {
        // Dokunuş tek karar (iOS `dokun`): bir değer, değişti + bırakıldı.
        const l = kaydiriciDegeri(bas.current / c.w, c.min, c.max, c.adim);
        if (l !== null) { his('light'); c.degisiyor(l); c.birakildi(l); }
      }
      son.current = null;
    },
    onPanResponderTerminate: () => { son.current = null; },
  }), []);
  const o = kaydiriciOrani(deger, min, max);
  const eylem = (ev: AccessibilityActionEvent) => {
    if (!acik) return;
    const l = adimla(deger, ev.nativeEvent.actionName === 'increment' ? 1 : -1, min, max, adim);
    if (l === deger) return;
    degisiyor(l);
    birakildi(l);
  };
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={erisimEtiketi}
      accessibilityValue={{ text: erisimDegeri }}
      accessibilityState={{ disabled: !acik }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={eylem}
      onLayout={ev => setW(ev.nativeEvent.layout.width)}
      style={[styles.kaydirici, acik ? null : styles.kilitli]}
      pointerEvents={acik ? 'auto' : 'none'}
      {...pan.panHandlers}
    >
      <View style={[styles.ray, { backgroundColor: r('cizgi', '') }]} />
      <View style={[styles.rayDolgu, { width: w * o, backgroundColor: r('vurgu', '') }]} />
      <View style={[styles.topuz, { left: w * o - TOPUZ / 2, backgroundColor: r('vurgu', '') }]} />
    </View>
  );
};

// ── Adım satırı ──────────────────────────────────────────────────────────

/** Uçta tuş kapalı: − yalnız `sira > 0`, + yalnız `sira < adet - 1`; kilitli/meşgul ikisi de kapalı. */
export const adimTuslari = (sira: number, adet: number, kilitli = false): { eksi: boolean; arti: boolean } => ({
  eksi: !kilitli && sira > 0,
  arti: !kilitli && sira < adet - 1,
});

export const SkAdimSatiri: React.FC<{
  etiket: string; degerMetni: string; degerRengi: string; sira: number; adet: number; kilitli?: boolean;
  sec: (sira: number) => void; testID?: string;
}> = ({ etiket, degerMetni, degerRengi, sira, adet, kilitli = false, sec, testID }) => {
  const r = renkCozucu(useSkTemaAdi());
  const t = adimTuslari(sira, adet, kilitli);
  const bas = (yeni: number) => { his('secim'); sec(yeni); };
  return (
    <View testID={testID} style={styles.adim}>
      <SkYazi rol="etiket" renk={r('soluk', '')} tekSatir>{etiket}</SkYazi>
      <View style={styles.esnek} />
      <View style={styles.tus}>
        <SkAksiyonTusu testID={testID ? `${testID}-eksi` : undefined} etiket={EKSI} accessibilityLabel={`${etiket} ${EKSI}`} asgariYukseklik={44} acik={t.eksi} basildi={() => bas(sira - 1)} />
      </View>
      <SkYazi rol="buyukDeger" renk={degerRengi} mono tekSatir style={styles.deger}>{degerMetni}</SkYazi>
      <View style={styles.tus}>
        <SkAksiyonTusu testID={testID ? `${testID}-arti` : undefined} etiket={ARTI} accessibilityLabel={`${etiket} ${ARTI}`} asgariYukseklik={44} acik={t.arti} basildi={() => bas(sira + 1)} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  kaydirici: { height: 44, justifyContent: 'center' },
  kilitli: { opacity: KILITLI_OPAKLIK },
  ray: { position: 'absolute', left: 0, right: 0, height: RAY, borderRadius: RAY / 2 },
  rayDolgu: { position: 'absolute', left: 0, height: RAY, borderRadius: RAY / 2 },
  topuz: { position: 'absolute', width: TOPUZ, height: TOPUZ, borderRadius: TOPUZ / 2 },
  adim: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  tus: { width: 44 },
  deger: { minWidth: 88, textAlign: 'center' },
});
