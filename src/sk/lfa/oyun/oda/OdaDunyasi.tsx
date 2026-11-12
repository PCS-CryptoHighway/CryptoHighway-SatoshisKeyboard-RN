/**
 * Odanın dünyası — LFA Play zemini (Blok 563; iOS `FocusChamberEnvironment.world(.neutral)`, LFA Play
 * `neutralWorld: true`). Sayılar `dunya.ts`ta.
 *
 * Katman sırası iOS `world()` ile aynı:
 *   1 taban derecelendirme (derinlik → zemin → derinlik; Pro'da `zeminBosluk` 020617 / `zeminBoslukOrta` 0A1526)
 *     + aksan derecelendirmesi · 2 imza ışığı (nefesle büyür/parlar) · 2.5 ufuk çizgisi ·
 *   3 amblem (halkalar, `Amblem.tsx`) · 4 parçacıklar (yükselen köz) · 6 kenar vinyeti · 7 faz-YUKARI parlaması.
 * Ustanın kendisi (`usta/Usta.tsx`) bu dünyanın ÜSTÜNDE çizilir (iOS `ReaderPresence` ZStack'te sonra).
 *
 * A-5 «katman»: degradeler ve parçacıklar yalnız faz / aksan / boy değişince çizilir. Nefes (3,4 sn),
 * sürüklenme (5 sn) ve parlama yalnız katman opaklığı / ölçeği / kaydırmasıdır, yerel sürücüde.
 * Faz geçişi (iOS `intensity` 0,7 sn easeInOut): dört fazın taban/ışık/vinyet katmanları bir kez çizilip
 * bağlı kalır, yalnız opaklıkları çapraz geçer (`FazKatmanlari`) — her karede ve her faz değişiminde
 * yeniden çizim yok. Radyal degradeler küçük rasterlenip büyütülür (`KucukRadyal`).
 * Kapılar (iOS): «ambient» kapalı → amblem ve parçacıklar çizilmez (motif + parçacık `fxAmbientOn`
 * kapılı), taban / ışık / zemin / vinyet kalır; Reduce Motion → nefes ve sürüklenme durur.
 *
 * Bilinen farklar (Reader görsel kabulü): kuşanılmış hattın doktrin dünyası (ensō / şimşek / örs, kendi
 * derecelendirmesi) ayrı dilim — hatlı oyuncu bu odayı hattın aksanıyla görür. Parlama iOS'ta
 * `plusLighter` (toplamalı) karışır, RN'de olağan bindirme. (8) giriş töreni (`dunyaToreni`, D4-6 Dōjō
 * ritüeli) burada; iOS enerjisindeki tören / boss dilasyonu / tutulan nefes terimleri RN'de 0 (bilinen fark).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { golgeTarifi, useTema } from '../../../tema';
import { HAREKET_IOS } from '../../../tema/tokens';
import { useEfektAyarlari } from '../../../ekranlar/ayarlar/efekt';
import { renk as rehberRenk } from '../../../ekranlar/rehber/renk';
import { selectLfaFazi, useOyunYerlesimi, type OdaBoyu } from '../yerlesim';
import { durust, useHareketKapisi } from '../hareket';
import { FazKatmanlari } from '../FazKatmanlari';
import { useGiyilenAksan } from '../aksan';
import { RAKAM_YERI } from '../KomboBlogu';
import type { LfaFazi } from '../faz';
import { Amblem } from './Amblem';
import {
  DUNYA_NEFES_SN,
  FAZ_SEVIYESI,
  ISIK_MERKEZI,
  NOTR_PARCACIK,
  PARLAMA,
  SURUKLENME_SN,
  UFUK,
  aksanDerecesi,
  enerji,
  imzaIsigi,
  parcacikHali,
  parcaciklar,
  vinyet,
} from './dunya';

/** iOS `WorldConfig.neutral` — Pro dalı bugünkü boşluk lacivertleri. */
export const PRO_BOSLUK = { ust: '#020617', orta: '#0A1526' } as const;
const FAZ_SIRASI: LfaFazi[] = ['idle', 'active', 'ultimate', 'omegatsu'];
const PARCACIKLAR = parcaciklar(NOTR_PARCACIK);

const ileriGeri = (v: Animated.Value, sn: number) =>
  Animated.loop(
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: sn * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: sn * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]),
  );

// ── Katmanlar ─────────────────────────────────────────────────────────────────────────────────

const alfaRenk = (renk: string, a: number) => {
  const h = renk.replace('#', '').slice(0, 6);
  const k = (i: number) => parseInt(h.slice(2 * i, 2 * i + 2), 16);
  return `rgba(${k(0)},${k(1)},${k(2)},${a})`;
};

/** (1) taban + aksan derecelendirmesi — yerel doğrusal degrade (bitmap yok; ölçüm: tam ekran SVG bitmap'i UI iş parçacığını yoruyordu). */
const Taban: React.FC<{ ust: string; orta: string; aksan: string; i: number }> = ({ ust, orta, aksan, i }) => {
  const a = aksanDerecesi(i);
  return (
    <>
      <LinearGradient testID="lfa-dunya-taban" colors={[ust, orta, ust]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[alfaRenk(aksan, a.ust), alfaRenk(aksan, 0), alfaRenk(aksan, a.alt)]} style={StyleSheet.absoluteFill} />
    </>
  );
};

/**
 * Radyal degrade, KÜÇÜK çizilip büyütülür: SVG bitmap'i `1 / KUCULTME` boyda rasterlenir, katman
 * `KUCULTME` kat ölçeklenir. Pürüzsüz degrade çözünürlük istemez; tam boy bitmap'ler (ışık ~2000 px,
 * parlama ~3800 px kare) emülatörde boşta yavaş UI 150+ / p50 81 ms veriyordu (Blok 563 ölçümü).
 */
export const KUCULTME = 4;
const KucukRadyal: React.FC<{ id: string; r: number; duraklar: Array<[number, string, number]> }> = ({ id, r, duraklar }) => {
  const k = r / KUCULTME;
  return (
    <View style={[styles.kutu, { width: 2 * k, height: 2 * k, left: r - k, top: r - k, transform: [{ scale: KUCULTME }] }]}>
      <Svg width={2 * k} height={2 * k}>
        <Defs>
          <RadialGradient id={id} cx={k} cy={k} r={k} gradientUnits="userSpaceOnUse">
            {duraklar.map(([o, renk, alfa], n) => (
              <Stop key={n} offset={o} stopColor={renk} stopOpacity={alfa} />
            ))}
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={2 * k} height={2 * k} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
};

/** (2) imza ışığı: kendi kutusunda, merkezi `ISIK_MERKEZI`; nefes = opaklık 0,7→1 + yarıçap payı (ölçek). */
const ImzaIsigi: React.FC<{ oda: OdaBoyu; aksan: string; e: number; nefes: Animated.Value }> = ({ oda, aksan, e, nefes }) => {
  const k = imzaIsigi(e);
  const m = Math.max(oda.w, oda.h);
  const r = m * k.yaricapOrani;
  const olcek = nefes.interpolate({ inputRange: [0, 1], outputRange: [1, (r + m * k.nefesYaricapPayi) / r] });
  const opaklik = nefes.interpolate({ inputRange: [0, 1], outputRange: [k.nefesTaban, 1] });
  return (
    <Animated.View
      testID="lfa-dunya-isik"
      style={[
        styles.kutu,
        { width: 2 * r, height: 2 * r, left: oda.w * ISIK_MERKEZI.x - r, top: oda.h * ISIK_MERKEZI.y - r },
        { opacity: opaklik, transform: [{ scale: olcek }] },
      ]}
    >
      <KucukRadyal id="dunya-isik" r={r} duraklar={[[0, aksan, k.tepeAlfa], [0.5, aksan, k.ortaAlfa], [1, aksan, 0]]} />
    </Animated.View>
  );
};

const Parcaciklar: React.FC<{ oda: OdaBoyu; aksan: string; e: number; i: number; nefes: Animated.Value; surukle: Animated.Value }> = ({
  oda, aksan, e, i, nefes, surukle,
}) => (
  <View testID="lfa-dunya-parcacik" style={StyleSheet.absoluteFill}>
    {PARCACIKLAR.map((m, n) => {
      const h = parcacikHali(m, e, i);
      return (
        <Animated.View
          key={n}
          style={[
            styles.kutu,
            {
              width: h.boy,
              height: h.boy,
              borderRadius: h.boy / 2,
              backgroundColor: aksan,
              left: m.x * oda.w - h.boy / 2,
              top: m.y * oda.h - h.boy / 2,
              opacity: nefes.interpolate({ inputRange: [0, 1], outputRange: [h.alfa * h.nefesTaban, h.alfa] }),
              transform: [{ translateY: surukle.interpolate({ inputRange: [0, 1], outputRange: [0, -h.yukselis] }) }],
            },
          ]}
        />
      );
    })}
  </View>
);

const Vinyet: React.FC<{ oda: OdaBoyu; i: number }> = ({ oda, i }) => {
  const v = vinyet(i);
  // X127-4: vinyet gölge rolü (iOS `FocusChamberEnvironment` `rdlGolge(0,58 − 0,18·i …)`); koyu temada α aynen.
  const g = golgeTarifi(useTema().ad, v.alfa);
  const bit = Math.max(oda.w, oda.h) * v.bitisOrani;
  const bas = Math.min(oda.w, oda.h) * v.basOrani;
  const s = bas / bit;
  // Kutu 2·bitiş; `max·0,78` her oranda yarı köşegeni (≤ max·0,71) aşar, ekranı tam örter.
  return (
    <View testID="lfa-dunya-vinyet" style={[styles.kutu, { width: 2 * bit, height: 2 * bit, left: oda.w / 2 - bit, top: oda.h / 2 - bit }]}>
      <KucukRadyal
        id="dunya-vinyet"
        r={bit}
        duraklar={[[0, `#${g.hex}`, 0], [s, `#${g.hex}`, 0], [s + (1 - s) / 2, `#${g.hex}`, 0], [1, `#${g.hex}`, g.alfa]]}
      />
    </View>
  );
};

/** (7) faz-YUKARI ödül parlaması: tek atış, `ceremony` (0,9 sn easeOut) — yarıçap büyürken söner. */
const Parlama: React.FC<{ oda: OdaBoyu; aksan: string; f: Animated.Value }> = ({ oda, aksan, f }) => {
  const m = Math.max(oda.w, oda.h);
  return (
    <Animated.View
      testID="lfa-dunya-parlama"
      style={[
        styles.kutu,
        { width: 2 * m, height: 2 * m, left: oda.w * ISIK_MERKEZI.x - m, top: oda.h * ISIK_MERKEZI.y - m },
        {
          opacity: f,
          transform: [{ scale: f.interpolate({ inputRange: [0, 1], outputRange: [1, PARLAMA.taban] }) }],
        },
      ]}
    >
      <KucukRadyal id="dunya-parlama" r={m} duraklar={[[0, aksan, PARLAMA.tepe], [0.5, aksan, PARLAMA.orta], [1, aksan, 0]]} />
    </Animated.View>
  );
};

/** (8) SAHNE GİRİŞ TÖRENİ (iOS `investiture`): yarıçap `max·(0,28 + 0,95·(1 − v))`, aksan 0,62·v → 0,24·v. */
export const TOREN = { tepe: 0.62, orta: 0.24, taban: 0.28, acilma: 0.95, sureSn: 1.6 } as const;
let torenAktif: ((tepe: number) => void) | null = null;
/** Dōjō ritüeli çağırır (iOS `.doctrineArenaIgnite`): dünya `tepe`den 1,6 sn easeOut söner. Ekran yoksa iş yok. */
export const dunyaToreni = (tepe: number) => torenAktif?.(tepe);

const GirisToreni: React.FC<{ oda: OdaBoyu; aksan: string; v: Animated.Value }> = ({ oda, aksan, v }) => {
  const m = Math.max(oda.w, oda.h);
  const enBuyuk = m * (TOREN.taban + TOREN.acilma);
  return (
    <Animated.View
      testID="lfa-dunya-toren"
      style={[
        styles.kutu,
        { width: 2 * enBuyuk, height: 2 * enBuyuk, left: oda.w * ISIK_MERKEZI.x - enBuyuk, top: oda.h * ISIK_MERKEZI.y - enBuyuk },
        {
          opacity: v,
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, TOREN.taban / (TOREN.taban + TOREN.acilma)] }) }],
        },
      ]}
    >
      <KucukRadyal id="dunya-toren" r={enBuyuk} duraklar={[[0, aksan, TOREN.tepe], [0.5, aksan, TOREN.orta], [1, aksan, 0]]} />
    </Animated.View>
  );
};

// ── Dünya ─────────────────────────────────────────────────────────────────────────────────────

const OdaDunyasiIc: React.FC = () => {
  const t = useTema();
  const oda = useOyunYerlesimi(s => s.oda);
  const komboUstY = useOyunYerlesimi(s => s.komboUstY);
  const faz = useLFAStore(selectLfaFazi);
  const aksan = useGiyilenAksan();
  const ambient = useEfektAyarlari(s => s.ambient);
  const { az, hareket, ortam } = useHareketKapisi();
  const kapi = { az, hareket };

  const pro = t.ad === 'pro';
  const ust = pro ? PRO_BOSLUK.ust : t.renk.derinlik;
  const orta = pro ? PRO_BOSLUK.orta : t.renk.zemin;

  const nefes = useRef(new Animated.Value(0)).current;
  const surukle = useRef(new Animated.Value(0)).current;
  const parlama = useRef(new Animated.Value(0)).current;
  const toren = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const ben = (tepe: number) => {
      toren.stopAnimation();
      toren.setValue(tepe);
      Animated.timing(toren, { toValue: 0, duration: TOREN.sureSn * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
    };
    torenAktif = ben;
    return () => {
      toren.stopAnimation();
      if (torenAktif === ben) torenAktif = null;
    };
  }, [toren]);

  useEffect(() => {
    if (!ortam) {
      nefes.setValue(0);
      surukle.setValue(0);
      return;
    }
    const d = [ileriGeri(nefes, DUNYA_NEFES_SN), ileriGeri(surukle, SURUKLENME_SN)];
    d.forEach(x => x.start());
    return () => {
      d.forEach(x => x.stop());
      nefes.setValue(0);
      surukle.setValue(0);
    };
  }, [ortam, nefes, surukle]);

  // Faz YUKARI → tek atış parlama (iOS `onChange(of: phase)`; faz frekansı, dokunuş değil).
  const oncekiFaz = useRef(faz);
  useEffect(() => {
    const yukari = FAZ_SIRASI.indexOf(faz) > FAZ_SIRASI.indexOf(oncekiFaz.current);
    oncekiFaz.current = faz;
    if (!yukari) return;
    parlama.setValue(1);
    const a = durust(parlama, 0, kapi, () =>
      Animated.timing(parlama, { toValue: 0, duration: HAREKET_IOS.sure.ceremony * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    );
    a?.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faz, parlama]);

  if (!oda) return null;
  const i0 = (f: LfaFazi) => FAZ_SEVIYESI[f];
  const iSimdi = i0(faz);
  // Amblem merkezi = sayı yerinin ortası (iOS X60-548 `emblemMerkezY = heroMerkezY`); ölçülmeden önce iOS'un
  // ölçüsüz dalı (boyun 0,34'ü).
  const merkezY = komboUstY !== null ? komboUstY + RAKAM_YERI / 2 : oda.h * 0.34;

  return (
    <View testID="lfa-dunya" pointerEvents="none" style={[StyleSheet.absoluteFill, styles.kirp]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <FazKatmanlari
        faz={faz}
        kapi={kapi}
        testID="lfa-dunya-alt"
        ciz={f => (
          <>
            <Taban ust={ust} orta={orta} aksan={aksan} i={i0(f)} />
            <ImzaIsigi oda={oda} aksan={aksan} e={enerji(i0(f))} nefes={nefes} />
          </>
        )}
      />
      <View
        testID="lfa-dunya-ufuk"
        style={[
          styles.kutu,
          { left: 0, right: 0, top: oda.h * UFUK.y - UFUK.kalinlik / 2, height: UFUK.kalinlik, backgroundColor: rehberRenk('brandCyan', t, UFUK.alfa) },
        ]}
      />
      {ambient ? (
        <Amblem w={oda.w} merkezY={merkezY} aksan={aksan} enerji={enerji(iSimdi)} seviye={iSimdi} nefes={nefes} ortam={ortam} />
      ) : null}
      {/* Parçacıklar tek takım: faz değişince boy/alfa/yükseliş anında oturur (iOS 0,7 sn geçiş — bilinen fark). */}
      {ambient ? <Parcaciklar oda={oda} aksan={aksan} e={enerji(iSimdi)} i={iSimdi} nefes={nefes} surukle={surukle} /> : null}
      <FazKatmanlari faz={faz} kapi={kapi} testID="lfa-dunya-ust" ciz={f => <Vinyet oda={oda} i={i0(f)} />} />
      <Parlama oda={oda} aksan={aksan} f={parlama} />
      <GirisToreni oda={oda} aksan={aksan} v={toren} />
    </View>
  );
};

/** Memo: ebeveyn çizilse de dünya yalnız faz, aksan, ayar ya da yerleşim değişince çizilir. */
export const OdaDunyasi = React.memo(OdaDunyasiIc);

const styles = StyleSheet.create({
  kutu: { position: 'absolute' },
  kirp: { overflow: 'hidden' },
});
