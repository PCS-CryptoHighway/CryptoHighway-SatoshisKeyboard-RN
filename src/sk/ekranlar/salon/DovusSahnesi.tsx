/**
 * DŌJŌ BOUT (A-21) — iOS `FightBoutView`. Punch-Out damarı: kata-botu telegraf
 * eder, oyuncu üç fiille cevap verir (PARRY sol · ART orta · STRIKE sağ).
 * Her dokunuş bant'a yazılır; KANONİK skor sunucunun yeniden oynatmasıdır,
 * yerel yargı yalnız sahne geri bildirimi.
 *
 * ═══ 120 Hz SÖZLEŞMESİ (iOS: TimelineView + Canvas, hareket kare tarihinden) ═══
 *   · Kare saati UI iş parçacığında: `useFrameCallback` → `simdi` (ms, bout sıfırına göre).
 *   · Şerit işaretleri, nefes, atılım, rakibin eğilişi, yargı sönüşü, hayalet izi
 *     hepsi `useAnimatedStyle` — JS iş parçacığı karede ÇALIŞMAZ.
 *   · React durumu yalnız GİRDİ ile değişir (eşleşen, kombo, son yargı);
 *     geri sayım ve kalan süre saniyede bir.
 *   · Girdi touch-down anında (gesture-handler `onBegin`; çoklu dokunuş — iki
 *     pad birlikte basılabilir). Saat iki tarafta aynı: `Date.now()`.
 *
 * Tören: kuşak + Gold makbuzu; yenilgi "IT HURTS MORE" + BEDAVA rematch.
 * Birincil tuş MERDİVEN YASASI'na SORULUR (`torenTusu`), burada yeniden yazılmaz.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Text } from '../../harf/Metin';
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { useAuthStore } from '../../../store/authStore';
import { SIFIR, salonT } from './dil';
import { useArena } from './durum';
import { useSecimler } from './secimler';
import {
  BANT_KUYRUK_MS,
  RAKIP_RENGI,
  YerelHakem,
  durusRengi,
  fiilRengi,
  komboAfisi,
  kusakRengi,
  torenTusu,
  type Yargi,
} from './dovus';
import { CELIK_NOTR, HAT_RENGI } from './kimlik';
import type { BantGirdisi, DovusFiili, KataOlayi, KosuBasladi, KosuBitti } from './tipler';
import { Cip, DovuscuGlifi, alfa, yazi } from './bilesenler/temel';
import { SalonIkon } from './bilesenler/ikon';

/** iOS `countdownSec` 2,4 sn — üç adım × 800 ms. */
export const GERI_SAYIM_MS = 2400;
const ILERI_BAKIS_MS = 2200;
const VURUS_CIZGISI_X = 52;
const SERIT_YUKSEKLIK = 74;

// ── Şerit işaretleri (UI iş parçacığı) ───────────────────────────────────

type IsaretProps = {
  olay: KataOlayi;
  sira: number;
  simdi: SharedValue<number>;
  serit: SharedValue<number>;
  eslesen: SharedValue<Record<number, 1>>;
  renk: string;
};

const OlayIsareti: React.FC<IsaretProps> = React.memo(({ olay, sira, simdi, serit, eslesen, renk }) => {
  const yaricap = olay.verb === 'ART' ? 11 : 8;
  const stil = useAnimatedStyle(() => {
    const dt = olay.atMs - simdi.value;
    if (eslesen.value[sira] || dt < -300 || dt > ILERI_BAKIS_MS) return { opacity: 0, transform: [{ translateX: -100 }] };
    const x = VURUS_CIZGISI_X + (dt / ILERI_BAKIS_MS) * (serit.value - VURUS_CIZGISI_X - 8);
    // Kaçan olay: vuruş çizgisinin gerisinde sönerek düşer.
    const a = dt < 0 ? Math.max(0, 1 + dt / 300) * 0.4 : 1;
    return { opacity: a, transform: [{ translateX: x - yaricap }] };
  });
  if (olay.verb === 'ART') {
    // ART — elmas (yukarı fiilin işareti).
    return (
      <Animated.View style={[styles.isaret, { top: SERIT_YUKSEKLIK / 2 - yaricap, width: yaricap * 2, height: yaricap * 2 }, stil]}>
        <View style={[styles.elmas, { width: yaricap * 1.414, height: yaricap * 1.414, backgroundColor: renk }]} />
      </Animated.View>
    );
  }
  return (
    <Animated.View style={[styles.isaret, { top: SERIT_YUKSEKLIK / 2 - yaricap, width: yaricap * 2, height: yaricap * 2 }, stil]}>
      <View style={{ width: yaricap * 2, height: yaricap * 2, borderRadius: yaricap, backgroundColor: alfa(renk, 0.9) }} />
      {olay.verb === 'PARRY' ? (
        <View style={[styles.halka, { width: yaricap * 2 + 6, height: yaricap * 2 + 6, borderRadius: yaricap + 3, borderColor: alfa(renk, 0.5) }]} />
      ) : null}
    </Animated.View>
  );
});

/** Kendi en iyi koşunun izi — vuruş çizgisinde kısa parlama (bant sabit, zaman kareden). */
const HayaletIzi: React.FC<{ bant: BantGirdisi[]; simdi: SharedValue<number>; renk: string }> = ({ bant, simdi, renk }) => {
  const zamanlar = useMemo(() => bant.map(b => b.tMs), [bant]);
  const stil = useAnimatedStyle(() => {
    let a = 0;
    for (let i = 0; i < zamanlar.length; i++) {
      const yas = simdi.value - zamanlar[i];
      if (yas > 0 && yas < 260) a = Math.max(a, 0.35 * (1 - yas / 260));
    }
    return { opacity: a };
  });
  return <Animated.View pointerEvents="none" style={[styles.hayalet, { backgroundColor: renk }, stil]} />;
};

// ── Pad (touch-down kaydı) ───────────────────────────────────────────────

const Ped: React.FC<{ etiket: string; fiil: DovusFiili; vurgu: string; dar?: boolean; murekkep: string; bas: (f: DovusFiili) => void }> = ({
  etiket,
  fiil,
  vurgu,
  dar,
  murekkep,
  bas,
}) => {
  const [basili, setBasili] = useState(false);
  const jest = useMemo(
    () =>
      Gesture.Tap()
        .withTestId(`salon-ped-jest-${fiil}`)
        .maxDuration(600_000)
        .shouldCancelWhenOutside(false)
        .runOnJS(true)
        .onBegin(() => {
          setBasili(true);
          bas(fiil);
        })
        .onFinalize(() => setBasili(false)),
    [bas, fiil],
  );
  return (
    <GestureDetector gesture={jest}>
      <View
        testID={`salon-ped-${fiil}`}
        accessible
        accessibilityRole="button"
        accessibilityLabel={etiket}
        onAccessibilityTap={() => bas(fiil)}
        style={[
          styles.ped,
          dar ? styles.pedDar : styles.esnek,
          basili ? [styles.pedBasili, { backgroundColor: vurgu }] : { backgroundColor: alfa(vurgu, 0.1), borderColor: alfa(vurgu, 0.4) },
        ]}
      >
        <Text style={[yazi('mono', dar ? 9 : 11, 900, 1.5), { color: basili ? murekkep : vurgu }]}>{etiket}</Text>
      </View>
    </GestureDetector>
  );
};

// ── Saniyelik saatler (yalnız kendini çizer) ─────────────────────────────

const KalanSure: React.FC<{ bas: number; sure: number; renk: string }> = ({ bas, sure, renk }) => {
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setSimdi(Date.now()), 250);
    return () => clearInterval(i);
  }, []);
  const kalan = Math.floor(Math.max(0, sure - (simdi - bas)) / 1000);
  return <Text style={[yazi('mono', 11, 700), styles.kalan, { color: renk }]}>{`0:${String(kalan).padStart(2, '0')}`}</Text>;
};

const GeriSayim: React.FC<{ bas: number; children: (adim: number) => React.ReactNode }> = ({ bas, children }) => {
  const hesapla = () => {
    const kalan = bas - Date.now();
    return kalan > 0 ? Math.max(1, Math.ceil(kalan / 800)) : 0;
  };
  const [adim, setAdim] = useState(hesapla);
  useEffect(() => {
    if (adim === 0) return;
    // 100 ms'lik yoklama: aynı adımda React yeniden çizmez; zamanlayıcı kayması adımı kaçırmaz.
    const i = setInterval(() => setAdim(hesapla()), 100);
    return () => clearInterval(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adim === 0]);
  return adim > 0 ? <>{children(adim)}</> : null;
};

// ── Sahne ────────────────────────────────────────────────────────────────

export const DovusSahnesi: React.FC<{ bout: KosuBasladi }> = ({ bout }) => {
  const t = useTema();
  const r = t.renk;
  const insets = useSafeAreaInsets();
  const durus = useSecimler(s => s.durus);
  const vurgu = durusRengi(durus);
  const sonuc = useArena(s => s.sonuc);
  const kata = bout.kata;

  /** Bout sıfırı — görünüşte bir kez kurulur (iOS `boutStart`). */
  const [bas] = useState(() => Date.now() + GERI_SAYIM_MS);
  const hakem = useRef(new YerelHakem(kata.events));
  const bant = useRef<BantGirdisi[]>([]);
  const [eslesenSayi, setEslesenSayi] = useState(0);
  const [kombo, setKombo] = useState(0);
  const enIyiKombo = useRef(0);
  const [sonYargi, setSonYargi] = useState<Yargi | null>(null);
  const [gonderildi, setGonderildi] = useState(false);

  // UI iş parçacığı: kare saati + şerit genişliği + eşleşen işaretler + son yargı anı.
  const simdi = useSharedValue(-GERI_SAYIM_MS);
  const basSv = useSharedValue(bas);
  const serit = useSharedValue(320);
  const eslesen = useSharedValue<Record<number, 1>>({});
  const yargiAni = useSharedValue(0);
  const egil = useSharedValue(0);
  const egilHedef = useSharedValue(0);
  const olaylar = kata.events;

  useFrameCallback(() => {
    'worklet';
    const n = Date.now() - basSv.value;
    simdi.value = n;
    // Bot telegrafı: yaklaşan eşleşmemiş PARRY varsa rakip öne eğilir — telegraf CHART'tan.
    let gelen = 0;
    for (let i = 0; i < olaylar.length; i++) {
      const dt = olaylar[i].atMs - n;
      if (olaylar[i].verb === 'PARRY' && dt > 0 && dt < 650 && !eslesen.value[i]) {
        gelen = 1;
        break;
      }
    }
    if (gelen !== egilHedef.value) {
      egilHedef.value = gelen;
      egil.value = withTiming(gelen ? -10 : 0, { duration: t.hareket.reveal });
    }
  });

  // Her hareket kare saatinden (`basSv + simdi` = karenin duvar saati) türetilir;
  // `simdi` okunduğu için stiller her karede yeniden hesaplanır.
  const nefes = (anlikMs: number) => {
    'worklet';
    return 1 + 0.015 * Math.sin((anlikMs / 1000) * 1.6);
  };
  const oyuncuStil = useAnimatedStyle(() => {
    const anlik = basSv.value + simdi.value;
    const yas = (anlik - yargiAni.value) / 1000;
    const atilim = yargiAni.value > 0 && yas >= 0 && yas < 0.22 ? (1 - yas / 0.22) * 14 : 0;
    return { transform: [{ translateX: atilim }, { scale: nefes(anlik) }] };
  });
  const rakipStil = useAnimatedStyle(() => ({
    transform: [{ translateX: egil.value }, { scaleX: -1 }, { scale: nefes(basSv.value + simdi.value) }],
  }));
  const yargiStil = useAnimatedStyle(() => {
    const yas = (basSv.value + simdi.value - yargiAni.value) / 1000;
    if (yargiAni.value === 0 || yas >= 0.6) return { opacity: 0 };
    return { opacity: 1 - Math.max(0, yas) / 0.6, transform: [{ scale: 1 + Math.max(0, yas) * 0.25 }] };
  });

  const bas_ = useCallback(
    (fiil: DovusFiili) => {
      const tMs = Date.now() - bas;
      if (tMs < 0 || tMs > kata.durationMs + BANT_KUYRUK_MS || gonderildi) return;
      bant.current.push({ tMs, verb: fiil });
      const { yargi, olay } = hakem.current.yargila(fiil, tMs);
      if (olay !== null) {
        eslesen.value = { ...eslesen.value, [olay]: 1 };
        setEslesenSayi(hakem.current.eslesen);
      }
      yargiAni.value = Date.now();
      setSonYargi(yargi);
      if (yargi === 'whiff') {
        setKombo(0);
        his('soft'); // iOS: hapticFeedback(style: .soft)
      } else {
        setKombo(k => {
          const y = k + 1;
          enIyiKombo.current = Math.max(enIyiKombo.current, y);
          return y;
        });
        his(yargi === 'perfect' ? 'medium' : 'light');
      }
    },
    [bas, kata.durationMs, gonderildi, eslesen, yargiAni],
  );

  // Otomatik kapanış: geri sayım + bout süresi + kuyruk payı. Görünüm kapanırsa iptal — bayat gönderim yok.
  useEffect(() => {
    const t_ = setTimeout(() => {
      const a = useArena.getState();
      if (a.sonuc || a.gonderiliyor) return;
      setGonderildi(true);
      a.bantGonder(bout.runId, bant.current);
    }, GERI_SAYIM_MS + kata.durationMs + 400);
    return () => clearTimeout(t_);
  }, [bout.runId, kata.durationMs]);

  // Gold kazanıldıysa cüzdan yansıması (Gold eşya olarak iner): bakiyeler REST'ten yeniden okunur.
  const qc = useQueryClient();
  const uid = useAuthStore(s => s.user?.uid);
  useEffect(() => {
    if (!sonuc || sonuc.rewardGold <= 0 || !uid) return;
    qc.invalidateQueries({ queryKey: ['wallet', uid] });
    qc.invalidateQueries({ queryKey: ['user-item-by-code', uid] });
  }, [sonuc, uid, qc]);

  const perdeRengi = (a: number) => (t.acik ? r.kart : alfa(r.derinlik, a));

  if (sonuc) {
    return (
      <View testID="salon-toren" style={[styles.ekran, { backgroundColor: r.derinlik, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Toren sonuc={sonuc} olaySayisi={kata.events.length} enIyiKombo={enIyiKombo.current} vurgu={vurgu} />
      </View>
    );
  }

  const komboYazisi = komboAfisi(kombo);
  return (
    <GestureHandlerRootView style={[styles.ekran, { backgroundColor: r.derinlik, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View testID="salon-bout" style={styles.ekran}>
        <View style={styles.baslik}>
          <Pressable
            testID="salon-bout-kapat"
            accessibilityRole="button"
            onPress={() => useArena.getState().boutKapat()}
            style={[styles.kapat, { backgroundColor: r.kart }]}
          >
            <SalonIkon ad="carpi" boy={13} renk={r.soluk} />
          </Pressable>
          <View style={styles.ortaBaslik}>
            <Text style={[yazi('mono', 12, 900, 2), { color: r.metin }]}>{kata.title}</Text>
            <Text testID="salon-bout-sayac" style={[yazi('mono', 9, 700), { color: alfa(vurgu, 0.8) }]} numberOfLines={1}>
              {eslesenSayi > 0 ? `${eslesenSayi}/${kata.events.length}` : SIFIR.hedefe(kata.events.length)}
            </Text>
          </View>
          <KalanSure bas={bas} sure={kata.durationMs} renk={r.soluk} />
        </View>

        <View style={styles.esnek} />

        <View style={styles.arena}>
          <View style={styles.dovusculer}>
            <Animated.View style={oyuncuStil}>
              <DovuscuGlifi vurgu={vurgu} en={56} boy={96} />
            </Animated.View>
            <Animated.View style={rakipStil}>
              <DovuscuGlifi vurgu={RAKIP_RENGI} en={56} boy={96} />
            </Animated.View>
          </View>
          <Animated.View pointerEvents="none" style={[styles.yargi, yargiStil]}>
            {sonYargi ? (
              <Text
                testID="salon-bout-yargi"
                style={[
                  yazi('mono', 16, 900, 3),
                  { color: sonYargi === 'perfect' ? r.altinMetin : sonYargi === 'hit' ? r.brandCyan : alfa(HAT_RENGI.tetsu, 0.8) },
                ]}
              >
                {salonT(sonYargi === 'perfect' ? 'etiket.perfect' : sonYargi === 'hit' ? 'etiket.hit' : 'etiket.whiff')}
              </Text>
            ) : null}
          </Animated.View>
          {komboYazisi ? (
            <Text testID="salon-bout-kombo" style={[t.yazi.bolum, styles.kombo, { color: vurgu }]}>
              {komboYazisi}
            </Text>
          ) : null}
        </View>

        <View
          style={styles.serit}
          onLayout={(e: LayoutChangeEvent) => {
            serit.value = e.nativeEvent.layout.width;
          }}
        >
          <View style={[styles.vurusCizgisi, { backgroundColor: alfa(r.metin, 0.35) }]} />
          {bout.bestTape?.length ? <HayaletIzi bant={bout.bestTape} simdi={simdi} renk={r.metin} /> : null}
          {kata.events.map((o, i) => (
            <OlayIsareti key={i} olay={o} sira={i} simdi={simdi} serit={serit} eslesen={eslesen} renk={fiilRengi(o.verb, r)} />
          ))}
        </View>

        <View style={styles.pedler}>
          <Ped etiket="PARRY" fiil="PARRY" vurgu={fiilRengi('PARRY', r)} murekkep={r.inkOnGold} bas={bas_} />
          <Ped etiket="ART" fiil="ART" vurgu={fiilRengi('ART', r)} murekkep={r.inkOnGold} bas={bas_} dar />
          <Ped etiket="STRIKE" fiil="STRIKE" vurgu={fiilRengi('STRIKE', r)} murekkep={r.inkOnGold} bas={bas_} />
        </View>

        <GeriSayim bas={bas}>
          {adim => (
            <View testID="salon-bout-gerisayim" pointerEvents="none" style={[StyleSheet.absoluteFill, styles.perde, { backgroundColor: perdeRengi(0.72) }]}>
              <Text style={[yazi('mono', 14, 900, 3), { color: r.metin }]}>{kata.title}</Text>
              <Text style={[yazi('inter', 11, 400), styles.ortala, { color: r.solukIkincil }]}>{kata.line}</Text>
              <Text style={[yazi('mono', 40, 900), { color: vurgu }]}>{adim}</Text>
            </View>
          )}
        </GeriSayim>

        {gonderildi ? <GonderimPerdesi runId={bout.runId} bant={bant.current} vurgu={vurgu} perde={perdeRengi(0.82)} /> : null}
      </View>
    </GestureHandlerRootView>
  );
};

const GonderimPerdesi: React.FC<{ runId: string; bant: BantGirdisi[]; vurgu: string; perde: string }> = ({ runId, bant, vurgu, perde }) => {
  const r = useTema().renk;
  const t = useTema();
  const hata = useArena(s => s.gonderimHatasi);
  return (
    <View testID="salon-bout-gonderim" style={[StyleSheet.absoluteFill, styles.perde, { backgroundColor: perde }]}>
      {hata ? (
        <>
          <Text style={[yazi('mono', 13, 900, 2), { color: HAT_RENGI.tetsu }]}>{salonT('fight.bout.signalLost')}</Text>
          <Pressable
            testID="salon-bout-yeniden-gonder"
            accessibilityRole="button"
            onPress={() => {
              his('medium');
              useArena.getState().bantGonder(runId, bant);
            }}
            style={[styles.kapsul, { backgroundColor: r.brandCyan }]}
          >
            <Text style={[t.yazi.bolum, { color: r.vurguUstu }]}>{salonT('fight.bout.resendTape')}</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator color={vurgu} />
          <Text style={[t.yazi.bolum, { color: r.soluk }]}>{salonT('fight.bout.judging')}</Text>
        </>
      )}
    </View>
  );
};

// ── Tören ────────────────────────────────────────────────────────────────

const TorenIstatistigi: React.FC<{ etiket: string; deger: number; renk: string }> = ({ etiket, deger, renk }) => {
  const t = useTema();
  return (
    <View style={styles.istatistik}>
      <Text style={[yazi('mono', 16, 900), { color: renk }]}>{deger}</Text>
      <Text style={[t.yazi.satir, { color: t.renk.solukIkincil }]}>{etiket}</Text>
    </View>
  );
};

const Toren: React.FC<{ sonuc: KosuBitti; olaySayisi: number; enIyiKombo: number; vurgu: string }> = ({ sonuc, olaySayisi, enIyiKombo, vurgu }) => {
  const t = useTema();
  const r = t.renk;
  const tus = torenTusu(sonuc.defeated, sonuc.unlockedKata);
  const a = useArena.getState;
  useEffect(() => {
    // iOS onAppear: yenilgi hapticFeedback(style: .rigid) · zafer haptic: .successPop
    his(sonuc.defeated ? 'rigid' : 'success');
  }, [sonuc.defeated]);
  return (
    <View style={styles.toren}>
      <View style={styles.esnek} />
      {sonuc.defeated ? (
        <View style={styles.torenGovde}>
          <Text testID="salon-toren-yenilgi" style={[yazi('mono', 24, 900, 3), { color: HAT_RENGI.tetsu }]}>
            {salonT('fight.bout.firstRule')}
          </Text>
          <Text style={[yazi('inter', 12, 400), styles.ortala, { color: r.solukIkincil }]}>
            {salonT('fight.bout.answered', sonuc.perfects + sonuc.hits, olaySayisi)}
          </Text>
          {enIyiKombo >= 5 ? (
            <Text style={[t.yazi.satir, { color: alfa(vurgu, 0.8) }]}>{salonT('fight.bout.bestChain', enIyiKombo)}</Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.torenGovde}>
          <Text testID="salon-toren-kusak" style={[yazi('mono', 80, 900), { color: kusakRengi(sonuc.band, r) }]}>
            {sonuc.band}
          </Text>
          <View style={styles.satirOrta}>
            {sonuc.firstClear ? <Cip metin={salonT('fight.bout.firstClear')} vurgu={r.brandGold} /> : null}
            {sonuc.newBest ? <Cip metin={salonT('fight.bout.newBest')} vurgu={r.brandCyan} /> : null}
          </View>
          <View style={styles.istatistikler}>
            <TorenIstatistigi etiket={salonT('etiket.perfect')} deger={sonuc.perfects} renk={r.brandGold} />
            <TorenIstatistigi etiket={salonT('etiket.hit')} deger={sonuc.hits} renk={r.brandCyan} />
            {/* iOS 185 `ceremonyStat(AppLocale.t("etiket.whiff"), …)` — EN "WHIFF" (önce "MISS"), TR "ISKA". */}
            <TorenIstatistigi etiket={salonT('etiket.whiff')} deger={sonuc.misses} renk={CELIK_NOTR} />
          </View>
          {sonuc.rewardGold > 0 ? (
            <View style={styles.makbuz}>
              <Text testID="salon-toren-gold" style={[yazi('mono', 20, 900, 1.5), { color: r.altinMetin }]}>
                {`+${sonuc.rewardGold} GOLD`}
              </Text>
              {sonuc.rewardPercent < 100 && sonuc.rewardSlot !== null ? (
                <Text style={[t.yazi.satir, { color: r.soluk }]}>{salonT('fight.bout.slotYield', sonuc.rewardSlot, sonuc.rewardPercent)}</Text>
              ) : null}
            </View>
          ) : (
            <Text style={[t.yazi.mantra, styles.makbuz, { color: r.soluk }]}>{salonT('fight.bout.trainingYield')}</Text>
          )}
        </View>
      )}
      <View style={styles.esnek} />
      <View style={styles.torenTuslari}>
        {tus.tur === 'kapi' ? (
          <>
            <Pressable
              testID="salon-toren-kapi"
              accessibilityRole="button"
              onPress={() => {
                his('light');
                a().ilerle(tus.kataId);
              }}
              style={[styles.birincil, { backgroundColor: r.brandGold }]}
            >
              <Text style={[yazi('mono', 13, 900, 2), { color: r.inkOnGold }]}>{tus.etiket}</Text>
            </Pressable>
            <Pressable
              testID="salon-toren-birdaha"
              accessibilityRole="button"
              onPress={() => {
                his('light');
                a().birDaha();
              }}
              style={[styles.birincil, styles.ikincil, { borderColor: alfa(vurgu, 0.45) }]}
            >
              <Text style={[t.yazi.bolum, { color: vurgu }]}>{salonT('fight.cta.oneMore')}</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            testID={tus.tur === 'yenidenSaldir' ? 'salon-toren-yenidensaldir' : 'salon-toren-birdaha'}
            accessibilityRole="button"
            onPress={() => {
              his('light');
              a().birDaha();
            }}
            style={[styles.birincil, { backgroundColor: tus.tur === 'yenidenSaldir' ? HAT_RENGI.tetsu : vurgu }]}
          >
            <Text style={[yazi('mono', 13, 900, 2), { color: r.inkOnGold }]}>
              {salonT(tus.tur === 'yenidenSaldir' ? 'fight.cta.attackAgain' : 'fight.cta.oneMore')}
            </Text>
          </Pressable>
        )}
        {/* KÖPRÜ — kapıya dönüş: bir `×` değil, adlandırılmış yol (üçüncül tuş, 44 pt). */}
        <Pressable
          testID="salon-toren-donus"
          accessibilityRole="button"
          onPress={() => {
            his('secim');
            a().boutKapat();
          }}
          style={styles.ucuncul}
        >
          <Text style={[t.yazi.eylem, { color: r.soluk }]}>{salonT('fight.bout.returnGate')}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  esnek: { flex: 1 },
  baslik: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12 },
  kapat: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  ortaBaslik: { flex: 1, alignItems: 'center', gap: 2 },
  kalan: { width: 44, textAlign: 'right' },
  arena: { height: 190, justifyContent: 'center' },
  dovusculer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 40, alignItems: 'flex-end' },
  yargi: { position: 'absolute', alignSelf: 'center', top: 190 / 2 - 64 - 10 },
  kombo: { position: 'absolute', alignSelf: 'center', top: 190 / 2 + 70 - 6 },
  serit: { height: SERIT_YUKSEKLIK, marginHorizontal: 12, overflow: 'hidden' },
  vurusCizgisi: { position: 'absolute', left: VURUS_CIZGISI_X - 1, width: 2, top: SERIT_YUKSEKLIK / 2 - 24, height: 48 },
  hayalet: { position: 'absolute', left: VURUS_CIZGISI_X - 3, top: SERIT_YUKSEKLIK / 2 - 34, width: 6, height: 5, borderRadius: 2 },
  isaret: { position: 'absolute', left: 0, alignItems: 'center', justifyContent: 'center' },
  elmas: { transform: [{ rotate: '45deg' }] },
  halka: { position: 'absolute', borderWidth: 1 },
  pedler: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 24 },
  ped: { height: 64, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pedDar: { width: 86 },
  pedBasili: { borderColor: 'transparent' },
  perde: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  ortala: { textAlign: 'center', paddingHorizontal: 48 },
  kapsul: { borderRadius: 999, paddingHorizontal: 20, paddingVertical: 8 },
  toren: { flex: 1, paddingHorizontal: 24 },
  torenGovde: { alignItems: 'center', gap: 16 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  istatistikler: { flexDirection: 'row', gap: 16, paddingTop: 4 },
  istatistik: { alignItems: 'center', gap: 2 },
  makbuz: { alignItems: 'center', gap: 4, paddingTop: 8 },
  torenTuslari: { gap: 8, paddingBottom: 40 },
  birincil: { borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ikincil: { borderWidth: 1 },
  ucuncul: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
