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
 * Faz geçişi (iOS `intensity` 0,7 sn easeInOut): yeni fazın katmanı eskinin üstünde 0,7 sn'de belirir,
 * sonra eski bırakılır — her karede yeniden çizim yok.
 * Kapılar (iOS): «ambient» kapalı → amblem ve parçacıklar çizilmez (motif + parçacık `fxAmbientOn`
 * kapılı), taban / ışık / zemin / vinyet kalır; Reduce Motion → nefes ve sürüklenme durur.
 *
 * Bilinen farklar (Reader görsel kabulü): kuşanılmış hattın doktrin dünyası (ensō / şimşek / örs, kendi
 * derecelendirmesi) ayrı dilim — hatlı oyuncu bu odayı hattın aksanıyla görür. Parlama iOS'ta
 * `plusLighter` (toplamalı) karışır, RN'de olağan bindirme. Giriş töreni (`.doctrineArenaIgnite`), boss
 * dilasyonu ve tutulan nefes terimleri D4-6 tören dilimine bağlı değil; bu dosyada 0.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useTema } from '../../../tema';
import { HAREKET_IOS } from '../../../tema/tokens';
import { useEfektAyarlari } from '../../../ekranlar/ayarlar/efekt';
import { renk as rehberRenk } from '../../../ekranlar/rehber/renk';
import { selectLfaFazi, useOyunYerlesimi, type OdaBoyu } from '../yerlesim';
import { durust, useHareketKapisi } from '../hareket';
import { FazGecisi } from '../FazGecisi';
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

const Taban: React.FC<{ oda: OdaBoyu; ust: string; orta: string; aksan: string; i: number }> = ({ oda, ust, orta, aksan, i }) => {
  const a = aksanDerecesi(i);
  return (
    <Svg width={oda.w} height={oda.h}>
      <Defs>
        <LinearGradient id="dunya-taban" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={ust} />
          <Stop offset="0.5" stopColor={orta} />
          <Stop offset="1" stopColor={ust} />
        </LinearGradient>
        <LinearGradient id="dunya-aksan" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={aksan} stopOpacity={a.ust} />
          <Stop offset="0.5" stopColor={aksan} stopOpacity={0} />
          <Stop offset="1" stopColor={aksan} stopOpacity={a.alt} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={oda.w} height={oda.h} fill="url(#dunya-taban)" />
      <Rect x={0} y={0} width={oda.w} height={oda.h} fill="url(#dunya-aksan)" />
    </Svg>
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
      <Svg width={2 * r} height={2 * r}>
        <Defs>
          <RadialGradient id="dunya-isik" cx={r} cy={r} r={r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={aksan} stopOpacity={k.tepeAlfa} />
            <Stop offset="0.5" stopColor={aksan} stopOpacity={k.ortaAlfa} />
            <Stop offset="1" stopColor={aksan} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={2 * r} height={2 * r} fill="url(#dunya-isik)" />
      </Svg>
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
  const bit = Math.max(oda.w, oda.h) * v.bitisOrani;
  const bas = Math.min(oda.w, oda.h) * v.basOrani;
  const s = bas / bit;
  return (
    <Svg width={oda.w} height={oda.h}>
      <Defs>
        <RadialGradient id="dunya-vinyet" cx={oda.w / 2} cy={oda.h / 2} r={bit} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#000000" stopOpacity={0} />
          <Stop offset={s} stopColor="#000000" stopOpacity={0} />
          <Stop offset={s + (1 - s) / 2} stopColor="#000000" stopOpacity={0} />
          <Stop offset="1" stopColor="#000000" stopOpacity={v.alfa} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={oda.w} height={oda.h} fill="url(#dunya-vinyet)" />
    </Svg>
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
      <Svg width={2 * m} height={2 * m}>
        <Defs>
          <RadialGradient id="dunya-parlama" cx={m} cy={m} r={m} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={aksan} stopOpacity={PARLAMA.tepe} />
            <Stop offset="0.5" stopColor={aksan} stopOpacity={PARLAMA.orta} />
            <Stop offset="1" stopColor={aksan} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={2 * m} height={2 * m} fill="url(#dunya-parlama)" />
      </Svg>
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
    <View testID="lfa-dunya" pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <FazGecisi
        faz={faz}
        kapi={kapi}
        testID="lfa-dunya-alt"
        ciz={f => (
          <>
            <Taban oda={oda} ust={ust} orta={orta} aksan={aksan} i={i0(f)} />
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
      <FazGecisi
        faz={faz}
        kapi={kapi}
        testID="lfa-dunya-ust"
        ciz={f => (
          <>
            {ambient ? <Parcaciklar oda={oda} aksan={aksan} e={enerji(i0(f))} i={i0(f)} nefes={nefes} surukle={surukle} /> : null}
            <Vinyet oda={oda} i={i0(f)} />
          </>
        )}
      />
      <Parlama oda={oda} aksan={aksan} f={parlama} />
    </View>
  );
};

/** Memo: ebeveyn çizilse de dünya yalnız faz, aksan, ayar ya da yerleşim değişince çizilir. */
export const OdaDunyasi = React.memo(OdaDunyasiIc);

const styles = StyleSheet.create({
  kutu: { position: 'absolute' },
});
