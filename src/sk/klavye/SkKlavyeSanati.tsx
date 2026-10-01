/**
 * KEYBOARD ART (A-8) — iOS `SK/Klavye/SKKlavyeSanati.swift` portu, SVG +
 * Reanimated. Tek silüet, kademeye göre malzeme ve IŞIK: uyanma dalgası ·
 * flaş + bırakış · ısı (parlama/köz) · nabız. Yedi kademenin malzemesi
 * (aşınma · kazıma · çatlak · dikiş) çizilir.
 *
 * ═══ KATMANLAR (prototipin SVG sırası) ═══
 *   1 kasa (gradyan + kenar) · aşınma · parlama · köz
 *   2 PAL dikişi (tuşların ALTINDA)
 *   3 tuşlar (kapak · çanak · harf) · çene yazısı ya da kazıma
 *   4 Primal/PAL çatlakları (tuşların ÜSTÜNDE)
 *   5 nabız (flaş katmanı)
 *
 * ═══ ZAMAN KAPISI ═══
 * Saat (`saat`, ms) yalnız bir şey hareket ederken akar: UI iş parçacığında
 * doğrusal bir `withTiming` ile `canliBitis`e kadar; bitince durur, boşta kare
 * çizilmez (iOS `TimelineView(.animation(paused:))` karşılığı). Her renk
 * `cizim.ts`in worklet fonksiyonlarıyla hesaplanır — iOS ile aynı matematik,
 * jest'te ölçülür.
 *
 * ⚠ YAZILI SAPMALAR: (a) Primal/PAL NEFESİ (kalp atışı · köz titremesi) sürücüsüz
 *   — katmanlar eğrinin dinlenme değerinde durur; uyanış yalnız Standard/Paragon
 *   çizer, nefes taşıyan yüzeyler (Inventory, Reforge) M2'nin Android adımıdır.
 *   (b) Harf dikey ortası SVG taban çizgisinden (0,35 em) yaklaşıktır.
 */
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, {
  Defs, FeGaussianBlur, Filter, G, Line, LinearGradient, Path, Pattern, Rect, Stop, Text as SvgText,
} from 'react-native-svg';
import {
  CENE, GENISLIK, KENAR, BIRIM, SATIRLAR, SUTUN, TUSLAR, TUSLAR_ALT, TUS_SIRASI, YUKSEKLIK,
  dalgaGecikmeleri, kapakYazisi, tusBul,
} from './duzen';
import {
  DOKU, GORUNUM, ISI, KALP_ATISI_DINLENME, KOR_TITREMESI_DINLENME, FLAS, asinmali, catlakli, dikisli, kazimali,
  uyanir as uyanirFn, type Kademe,
} from './malzeme';
import {
  dalgaSuresi, flasSuresi, isiSimdi, kasaKenari, kozOpakligi, nabizOpakligi, parlamaOpakligi, tusRengi,
} from './cizim';

const ARect = Animated.createAnimatedComponent(Rect);
const AText = Animated.createAnimatedComponent(SvgText);

const simdi = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const hx = (h: string, a = 1) => (a >= 1 ? `#${h}` : `#${h}${Math.round(a * 255).toString(16).padStart(2, '0')}`);

export type DisFlas = { kod: string; an: number };

type Props = {
  kademe: Kademe;
  /** Prototipin `awake`i (vuruş ≥ waking). */
  uyanik: boolean;
  /** Dalganın başladığı an (ms); `null` + `uyanik` ⇒ doğrudan uyanık. */
  uyanmaAni: number | null;
  /** Dalganın kaynağı (prototipin `origin`i). */
  koken: string | null;
  /** Basılan tuşun kodu + merkezinin PENCERE noktası (parçacıklar oradan doğar). */
  basildi: (kod: string, nokta: { x: number; y: number } | null) => void;
  /** `setHeat` (−1…1). */
  isi?: number;
  /** `pulse()` anı (ms). */
  nabizAni?: number | null;
  /** Dış tuş flaşı (arcade ↑/↓) — olay ÇAĞRILMAZ. */
  disFlas?: DisFlas | null;
  /** Klavyenin pencere çerçevesi (parçacık, alev). */
  cerceve?: (r: { x: number; y: number; w: number; h: number }) => void;
};

const KASA_YOLU = `M24 2 H${GENISLIK - 24} A22 22 0 0 1 ${GENISLIK - 2} 24 V${YUKSEKLIK - 24} A22 22 0 0 1 ${GENISLIK - 24} ${YUKSEKLIK - 2} H24 A22 22 0 0 1 2 ${YUKSEKLIK - 24} V24 A22 22 0 0 1 24 2 Z`;

type Ortak = {
  saat: SharedValue<number>;
  uyanmaSV: SharedValue<number>;
  flaslar: SharedValue<number[]>;
};

const TusKatmani: React.FC<{ i: number; kademe: Kademe; uyanik: boolean; gecikme: number; o: Ortak }> = React.memo(
  ({ i, kademe, uyanik, gecikme, o }) => {
    const t = TUSLAR[i];
    const bak = GORUNUM[kademe];
    const uy = uyanirFn(kademe);
    const kapak = useAnimatedProps(() => {
      const c = tusRengi(bak, uy, uyanik, o.uyanmaSV.value, o.saat.value, gecikme, o.flaslar.value[i] ?? -1);
      return { y: t.y + c.dy, fill: c.kapak, stroke: c.kenar };
    });
    const canak = useAnimatedProps(() => {
      const c = tusRengi(bak, uy, uyanik, o.uyanmaSV.value, o.saat.value, gecikme, o.flaslar.value[i] ?? -1);
      return { y: t.y + 5 + c.dy, fill: c.canak };
    });
    const harf = useAnimatedProps(() => {
      const c = tusRengi(bak, uy, uyanik, o.uyanmaSV.value, o.saat.value, gecikme, o.flaslar.value[i] ?? -1);
      return { y: t.y + t.yukseklik / 2 + 1 + 15 * 0.35 + c.dy, fill: c.harf };
    });
    return (
      <G>
        <ARect x={t.x} y={t.y} width={t.genislik} height={t.yukseklik} rx={7} strokeWidth={1.5} animatedProps={kapak} />
        <ARect x={t.x + 6} y={t.y + 5} width={t.genislik - 12} height={t.yukseklik - 14} rx={5} animatedProps={canak} />
        {t.etiket !== '' && (
          <AText
            x={t.x + t.genislik / 2}
            y={t.y + t.yukseklik / 2 + 6}
            fontSize={15}
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing={0.3}
            textAnchor="middle"
            animatedProps={harf}
          >
            {kapakYazisi(t)}
          </AText>
        )}
      </G>
    );
  },
);

export const SkKlavyeSanati: React.FC<Props> = ({
  kademe, uyanik, uyanmaAni, koken, basildi, isi = 0, nabizAni = null, disFlas = null, cerceve,
}) => {
  const bak = GORUNUM[kademe];
  const gecikmeler = useMemo(() => dalgaGecikmeleri(koken ?? 'Space'), [koken]);

  const saat = useSharedValue(simdi());
  const uyanmaSV = useSharedValue(uyanmaAni ?? -1);
  const flaslar = useSharedValue<number[]>(TUSLAR.map(() => -1));
  const isiEski = useSharedValue(0);
  const isiYeni = useSharedValue(0);
  const isiAni = useSharedValue(-1e9);
  const nabizSV = useSharedValue(-1);
  const canliBitis = useRef(0);
  const olcek = useRef(0);
  const pencere = useRef({ x: 0, y: 0 });
  const kap = useRef<View>(null);

  /** Saat `bitis`e kadar UI iş parçacığında akar (doğrusal). */
  const uzat = useCallback(
    (bitis: number) => {
      if (bitis <= canliBitis.current) return;
      canliBitis.current = bitis;
      const n = simdi();
      saat.value = n;
      saat.value = withTiming(bitis, { duration: Math.max(0, bitis - n), easing: Easing.linear });
    },
    [saat],
  );

  // Uyanma dalgası.
  useEffect(() => {
    uyanmaSV.value = uyanmaAni ?? -1;
    if (uyanmaAni != null && uyanirFn(kademe)) uzat(uyanmaAni + dalgaSuresi(gecikmeler));
  }, [uyanmaAni, kademe, gecikmeler, uyanmaSV, uzat]);

  // Isı (`.glowlayer` 500 ms).
  const sonIsi = useRef(0);
  useEffect(() => {
    const n = simdi();
    const yeni = Math.max(-1, Math.min(1, isi));
    if (yeni === sonIsi.current) return;
    isiEski.value = isiSimdi(isiEski.value, isiYeni.value, isiAni.value, n);
    isiYeni.value = yeni;
    isiAni.value = n;
    sonIsi.current = yeni;
    uzat(n + 500);
  }, [isi, isiEski, isiYeni, isiAni, uzat]);

  // Nabız (`kb-flash` 900 ms).
  useEffect(() => {
    if (nabizAni == null) return;
    nabizSV.value = nabizAni;
    uzat(nabizAni + 900);
  }, [nabizAni, nabizSV, uzat]);

  const yak = useCallback(
    (kod: string, an: number) => {
      const ix = TUS_SIRASI[kod];
      if (ix == null) return;
      const yeni = flaslar.value.slice();
      yeni[ix] = an;
      flaslar.value = yeni;
      uzat(an + flasSuresi(gecikmeler[ix] ?? 0));
    },
    [flaslar, gecikmeler, uzat],
  );

  // Dış flaş (arcade ↑/↓).
  useEffect(() => {
    if (disFlas) yak(disFlas.kod, disFlas.an);
  }, [disFlas, yak]);

  const olc = useCallback(() => {
    kap.current?.measureInWindow((x, y, w, h) => {
      pencere.current = { x, y };
      cerceve?.({ x, y, w, h });
    });
  }, [cerceve]);

  const yerlesim = (e: LayoutChangeEvent) => {
    olcek.current = e.nativeEvent.layout.width / GENISLIK;
    olc();
  };

  /** Aynı kare: önce tuş yanar, sonra olay (prototipin `wake`i). */
  const bas = (e: GestureResponderEvent) => {
    const s = olcek.current;
    const kod = s > 0 ? tusBul(e.nativeEvent.locationX / s, e.nativeEvent.locationY / s) : 'Space';
    yak(kod, simdi());
    const t = TUSLAR[TUS_SIRASI[kod]];
    basildi(kod, t && s > 0 ? { x: pencere.current.x + t.merkezX * s, y: pencere.current.y + t.merkezY * s } : null);
    olc();
  };

  const o: Ortak = { saat, uyanmaSV, flaslar };
  const paragon = kademe === 'paragon';
  const uyMi = uyanirFn(kademe);

  const kasaKenarP = useAnimatedProps(() => ({ stroke: kasaKenari(bak, paragon, uyanik, uyanmaSV.value, saat.value) }));
  const parlamaP = useAnimatedProps(() => {
    const h = isiSimdi(isiEski.value, isiYeni.value, isiAni.value, saat.value);
    return { opacity: parlamaOpakligi(bak, uyMi, paragon, uyanik, uyanmaSV.value, saat.value, h) };
  });
  const kozP = useAnimatedProps(() => ({ opacity: kozOpakligi(isiSimdi(isiEski.value, isiYeni.value, isiAni.value, saat.value)) }));
  const nabizP = useAnimatedProps(() => ({ opacity: nabizOpakligi(nabizSV.value, saat.value) }));

  const pad = KENAR, u = BIRIM, sutun = SUTUN, satir = SATIRLAR.length;
  const taban = TUSLAR_ALT + KENAR;
  const orta = GENISLIK / 2;

  return (
    <View
      ref={kap}
      onLayout={yerlesim}
      style={styles.kap}
      accessible
      accessibilityRole="button"
      accessibilityLabel="Satoshi's Keyboard"
      onAccessibilityTap={() => basildi('Space', null)}
    >
      <Pressable onPressIn={bas} style={StyleSheet.absoluteFill} testID="sk-klavye">
        <Svg width="100%" height="100%" viewBox={`0 0 ${GENISLIK} ${YUKSEKLIK}`}>
          <Defs>
            <LinearGradient id="kasa" x1="0" y1="2" x2="0" y2={YUKSEKLIK - 2} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={hx(bak.kasaUst)} />
              <Stop offset="1" stopColor={hx(bak.kasaAlt)} />
            </LinearGradient>
            <Filter id="parlama" x="-20%" y="-20%" width="140%" height="140%">
              <FeGaussianBlur stdDeviation={DOKU.parlamaBulanik} />
            </Filter>
            <Filter id="yumusak" x="-10%" y="-10%" width="120%" height="120%">
              <FeGaussianBlur stdDeviation={DOKU.yumusakBulanik} />
            </Filter>
            {asinmali(kademe) && (
              <Pattern id="asinma" width={DOKU.asinmaAdimi} height={DOKU.asinmaAdimi} patternUnits="userSpaceOnUse" patternTransform={`rotate(${DOKU.asinmaAcisi})`}>
                <Line x1="0" y1="0" x2="0" y2={DOKU.asinmaAdimi} stroke={hx(DOKU.asinma)} strokeWidth={DOKU.asinmaKalinlik} strokeOpacity={DOKU.asinmaOpaklik} />
              </Pattern>
            )}
          </Defs>

          {/* 1 · kasa */}
          <Path d={KASA_YOLU} fill="url(#kasa)" />
          {asinmali(kademe) && <Path d={KASA_YOLU} fill="url(#asinma)" />}
          <ARect x={2} y={2} width={GENISLIK - 4} height={YUKSEKLIK - 4} rx={22} fill="none" strokeWidth={2} animatedProps={kasaKenarP} />
          <ARect x={pad} y={pad} width={sutun * u} height={satir * u} rx={12} fill={hx(bak.parlama)} filter="url(#parlama)" opacity={0} animatedProps={parlamaP} />
          <ARect x={pad + 40} y={pad + 30} width={sutun * u - 80} height={satir * u - 60} rx={12} fill={hx(ISI.koz)} filter="url(#parlama)" opacity={0} animatedProps={kozP} />

          {/* 2 · PAL dikişi */}
          {dikisli(kademe) && (
            <Rect
              x={pad - DOKU.dikisTasma}
              y={pad - DOKU.dikisTasma}
              width={sutun * u + 2 * DOKU.dikisTasma}
              height={satir * u + 2 * DOKU.dikisTasma}
              rx={DOKU.dikisKose}
              fill={hx(DOKU.dikis)}
              opacity={KOR_TITREMESI_DINLENME}
            />
          )}

          {/* 3 · tuşlar */}
          {TUSLAR.map((_, i) => (
            <TusKatmani key={TUSLAR[i].kod} i={i} kademe={kademe} uyanik={uyanik} gecikme={gecikmeler[i]} o={o} />
          ))}
          {kazimali(kademe) ? (
            <>
              <G opacity={kademe === 'ancient-legendary' ? DOKU.kazimaPariltiAL : DOKU.kazimaParilti} filter="url(#yumusak)">
                {DOKU.kazima.map((s, i) => (
                  <SvgText key={i} x={orta} y={taban + DOKU.kazimaIlkSatir + i * DOKU.kazimaSatirAraligi} fontSize={DOKU.kazimaPunto} fontFamily="monospace" letterSpacing={DOKU.kazimaAralikEm * DOKU.kazimaPunto} textAnchor="middle" fill={hx(bak.parlama)}>
                    {s}
                  </SvgText>
                ))}
              </G>
              {DOKU.kazima.map((s, i) => (
                <SvgText key={`k${i}`} x={orta} y={taban + DOKU.kazimaIlkSatir + i * DOKU.kazimaSatirAraligi} fontSize={DOKU.kazimaPunto} fontFamily="monospace" letterSpacing={DOKU.kazimaAralikEm * DOKU.kazimaPunto} textAnchor="middle" fill={hx(bak.parlama)}>
                  {s}
                </SvgText>
              ))}
            </>
          ) : (
            <SvgText x={orta} y={taban + 22 - 2.4} fontSize={12} fontFamily="monospace" letterSpacing={0.35 * 12} textAnchor="middle" fill={hx(bak.harf, 0.35)}>
              SATOSHI'S KEYBOARD
            </SvgText>
          )}

          {/* 4 · çatlaklar */}
          {catlakli(kademe) && (
            <G opacity={KALP_ATISI_DINLENME}>
              <G filter="url(#yumusak)">
                {DOKU.catlaklar.map((d, i) => (
                  <Path key={i} d={d} fill="none" stroke={hx(bak.parlama)} strokeWidth={DOKU.catlakPariltiKalinlik} strokeLinecap="round" strokeLinejoin="round" />
                ))}
              </G>
              {DOKU.catlaklar.map((d, i) => (
                <Path key={`c${i}`} d={d} fill="none" stroke={hx(DOKU.catlakCekirdek)} strokeWidth={DOKU.catlakCekirdekKalinlik} strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </G>
          )}

          {/* 5 · nabız */}
          <ARect x={2} y={2} width={GENISLIK - 4} height={YUKSEKLIK - 4} rx={22} fill={hx(FLAS.katman)} opacity={0} animatedProps={nabizP} />
        </Svg>
      </Pressable>
    </View>
  );
};

/** Çene payı dahil oran (884 × 368). */
export const KLAVYE_ORANI = GENISLIK / YUKSEKLIK;
export const KLAVYE_CENE = CENE;

const styles = StyleSheet.create({
  kap: { width: '100%', aspectRatio: GENISLIK / YUKSEKLIK },
});
