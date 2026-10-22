/**
 * SUNUCU DENEMESİNİN İKİ SİNEMASI (Blok 279 · T6; iOS ikizi Blok 269 `SKDenemeToreni.swift`).
 *
 * ═══ NE ═══
 * Web `w-trial-221` `TrialUnlockCinematic` ve `TrialEndCinematic` ile aynı içerik, aynı söz
 * (EN = web `fx:*`; Quantum Reforge adı web Blok 293'ten beri webde de; iOS T5 EN ile bayt bayt):
 *   · AÇILIM — 10./20. dakika (ya da replay): kademe adı, uyanık klavye, kademenin görünüm satırı,
 *     ad · kaldıraç · kalan süre (oyun saatiyle), "Equip it" → `POST /sk/keyboard/equip`, "Later".
 *   · BİTİŞ — 30. dakika (ya da replay'in 5 dakikası): klavyeler çatlar, köze döner; SK·AI satırı
 *     (Standard'ın sunucudaki artısı); "Go to Quantum Reforge" · "Keep playing"; kendi klavyelerin kalır.
 *
 * ═══ YER ═══
 * SK kökü (`SkNavigator`, iOS `SKKokKatmani`): kapsül, çekmece ve Unity katmanının ÜSTÜNDE tek katman.
 * iOS sırası kesim · DENEME · piyasa şovu · Omegatsu; RN SK kökünde öteki üç yuva YOK (ölçüldü:
 * kesim töreni, piyasa şovu ve Omegatsu sonucu SK kökünde takılı değil) → katman tek başına, sıra
 * yeri onlar gelince bu satırın ardı. ⓘ sayfası küresel `SheetHost`ta (`AppNavigator`) — katmanın
 * üstünde açılır (iOS sayfayı törenin kendi katmanına koyar; RN'de sayfa zaten üstte).
 *
 * ═══ TEK KAYNAK ═══
 * Gösterim yalnız sunucunun cevabından: `toren.ts` (268'in `gecisBul`u; ilk cevapta gösterim yok).
 * Sayı burada üretilmez; kalan süre `trial.endsAt` / klavyenin `trialEndsAt`i − oyun saati.
 *
 * ═══ TÖREN PROTOKOLÜ ═══
 * Açılış yalnız `denemeTorenKapisi.ac()`tan: ortam sessiz değilse 2 sn arayla yeniden dener (gösterim
 * kaybolmaz). Kapanış bitirişte ve sökümde (bayrak sızarsa bütün otomatik açılışlar susar).
 *
 * ═══ AYRI DİLİM (iOS T5 ile aynı) ═══
 * Web bitiş sinemasının QUESTS · DAILY STREAK · NOTIFICATIONS kutuları görev, seri ve bildirim verisi
 * ister; bu dilimde YOK (sahte satır yazılmaz).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { queryClient } from '../../providers/QueryProvider';
import { SkYazi } from '../kabuk/SkYazi';
import { OLCU, rdl } from '../kabuk/tema';
import { skDil } from '../kabuk/dil';
import { yolYurut } from '../kabuk/yol';
import { useTema } from '../tema';
import { yay } from '../tema/roller';
import { HAREKET_IOS } from '../tema/tokens';
import { alfa } from '../uyanis/ekran/parcalar';
import { fx } from '../fx/fx';
import { SkParcacikKatmani } from '../fx/SkParcacikKatmani';
import { SkKlavyeSanati } from '../klavye/SkKlavyeSanati';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { BANTLAR, kaldiracYazisi, klavyeAdi, merdivenKaldiraci, type Kademe } from '../terminal/bicim';
import { seciliParaDili } from '../para/sanalDolar';
import { buyukHarf } from '../harf/harf';
import { klavyeKusanGonder, standardArtisiOku } from '../../services/skKlavye/skKlavye.service';
import type { DenemeDurumu } from '../../services/skIlerleme/skIlerleme.service';
import { DENEME_YOL_ANAHTARI, kaynakOyunSaati, useDenemeKaynagi, type DenemeYolKaynagi } from './useDenemeYolu';
import { kademeAdi, sureMetni, type DenemeAcilimi, type DenemeBitisi } from './gorunum';
import { denemeTorenKapisi, useDenemeToreni, YENIDEN_DENE_MS, type DenemeGosterimi } from './toren';
import { basilabilir, dugmeVar, kus, satir, type KusanmaHali, type KusanmaSatiri } from './kusanma';
import { denemeT, denemeTf } from './dil';

const kademeMi = (tier: string): tier is Kademe => BANTLAR.some(b => b.id === tier);
const sanatKademesi = (tier: string): Kademe => (kademeMi(tier) ? tier : 'standard');
const nabizSaati = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const denemesi = (k: DenemeYolKaynagi | undefined): DenemeDurumu | null =>
  k?.hal.tur === 'hazir' ? k.hal.veri.trial ?? null : null;

// ── Kök bağlantısı ─────────────────────────────────────────────────────────────────────────

/** SK kökünde bir kez takılır (`SkNavigator`). */
export const SkDenemeToreni: React.FC = () => {
  const uid = useAuthStore(s => s.user?.uid);
  // Uygulamanın tek istemcisi (`QueryProvider` da bunu verir); kök katmanı sağlayıcıya bağımlı kalmaz.
  const kaynak = useDenemeKaynagi(uid, queryClient);
  const navigation = useNavigation();
  useEffect(() => {
    useDenemeToreni.getState().sifirla();
  }, [uid]);
  useEffect(() => {
    useDenemeToreni.getState().isle(kaynak, Date.now());
  }, [kaynak]);
  const orsaGit = useCallback(() => {
    yolYurut('quantumForge', navigation as never);
  }, [navigation]);
  return <SkDenemeToreniKatmani uid={uid} kaynak={kaynak} orsaGit={orsaGit} />;
};

type Asama = 'acilim' | 'bitis';

export const SkDenemeToreniKatmani: React.FC<{
  uid: string | undefined;
  kaynak: DenemeYolKaynagi | undefined;
  orsaGit?: () => void;
}> = ({ uid, kaynak, orsaGit }) => {
  const istek = useDenemeToreni(s => s.gosterim);
  const [gosterilen, setGosterilen] = useState<DenemeGosterimi | null>(null);
  const [asama, setAsama] = useState<Asama | null>(null);
  const [deneme, setDeneme] = useState(0);
  const acik = useRef(false);

  // Bekleyen gösterim varsa ve ortam sessizse açar; değilse sıraya girer (2 sn sonra yeniden).
  useEffect(() => {
    if (asama || !istek) return;
    if (!denemeTorenKapisi.ac()) {
      const z = setTimeout(() => setDeneme(n => n + 1), YENIDEN_DENE_MS);
      return () => clearTimeout(z);
    }
    acik.current = true;
    setGosterilen(istek);
    setAsama(istek.acilim ? 'acilim' : 'bitis');
  }, [istek, asama, deneme]);

  useEffect(
    () => () => {
      if (acik.current) denemeTorenKapisi.kapat();
    },
    [],
  );

  /** Açılımın ardından aynı cevabın bitişi varsa o; yoksa tören kapanır. */
  const ilerle = useCallback(() => {
    if (asama === 'acilim' && gosterilen?.bitis) {
      setAsama('bitis');
      return;
    }
    denemeTorenKapisi.kapat();
    acik.current = false;
    // Arada yeni bir gösterim geldiyse o söndürülmez; sırası gelir.
    if (gosterilen) useDenemeToreni.getState().kapat(gosterilen.no);
    setGosterilen(null);
    setAsama(null);
  }, [asama, gosterilen]);

  useEffect(() => {
    if (!asama) return;
    const abone = BackHandler.addEventListener('hardwareBackPress', () => {
      ilerle();
      return true;
    });
    return () => abone.remove();
  }, [asama, ilerle]);

  if (!asama || !gosterilen) return null;
  const trial = denemesi(kaynak);
  const oyunSimdi = kaynak ? kaynakOyunSaati(kaynak, Date.now()) : Date.now();
  return (
    <View style={StyleSheet.absoluteFill}>
      {asama === 'acilim' && gosterilen.acilim ? (
        <AcilimSinemasi key={`a${gosterilen.no}`} g={gosterilen.acilim} trial={trial} oyunSimdi={oyunSimdi} uid={uid} bitir={ilerle} />
      ) : null}
      {asama === 'bitis' && gosterilen.bitis ? (
        <BitisSinemasi key={`b${gosterilen.no}`} g={gosterilen.bitis} bitir={ilerle} orsaGit={orsaGit} />
      ) : null}
      <SkParcacikKatmani />
    </View>
  );
};

// ── Ortak ──────────────────────────────────────────────────────────────────────────────────

/** Birincil (dolu vurgu) ve ikincil (çizgili) düğme — SK düğme rolü (`dugme`, köşe 6). */
const Dugme: React.FC<{ metin: string; birincil: boolean; bas: () => void; soluk?: boolean; testID: string }> = ({
  metin,
  birincil,
  bas,
  soluk,
  testID,
}) => {
  const r = rdl();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={() => {
        if (birincil) fx.his('medium');
        else fx.his('light');
        bas();
      }}
      style={[
        s.dugme,
        birincil ? s.dugmeBirincil : s.dugmeIkincil,
        birincil ? { backgroundColor: r.vurgu, borderColor: r.vurgu } : { borderColor: r.cizgi },
        soluk ? s.soluk : null,
      ]}
    >
      <SkYazi rol="dugme" renk={birincil ? r.vurguUstu : r.vurgu} tekSatir>
        {metin}
      </SkYazi>
    </Pressable>
  );
};

const satirMetni = (x: KusanmaSatiri): string => {
  switch (x.tur) {
    case 'sunucu':
      return x.metin;
    case 'kapali':
      return denemeT('sk.deneme.kusan.kapali', 'The game server has the terminal closed right now.');
    case 'ulasilamadi':
      return denemeT('sk.deneme.kusan.ag', 'Network error. Check your connection and try again');
  }
};

/** Kademenin görünüm satırı (= web `forge:tier.look.*`). */
const gorunumSatiri = (tier: string): string => denemeT('sk.deneme.gorunum.' + tier, '');

// ── Açılım (web TrialUnlockCinematic) ──────────────────────────────────────────────────────

const AcilimSinemasi: React.FC<{
  g: DenemeAcilimi;
  trial: DenemeDurumu | null;
  oyunSimdi: number;
  uid: string | undefined;
  bitir: () => void;
}> = ({ g, trial, oyunSimdi, uid, bitir }) => {
  const r = rdl();
  const t = useTema();
  const qc = useQueryClient();
  const azalt = useReducedMotion();
  const [kusanma, setKusanma] = useState<KusanmaHali>({ tur: 'hazir' });
  const [nabizAni, setNabizAni] = useState<number | null>(null);
  const cerceve = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const baslik = useSharedValue(azalt ? 1 : 0);
  const klavye = useSharedValue(azalt ? 1 : 0);
  const bitti = useRef(false);

  // Açılış dakikası sunucunun satırından (`unlocked[].atMs`); replay kendi beş dakikasından sayar.
  const dakika = Math.round((trial?.unlocked.find(u => u.tier === g.tier)?.atMs ?? 0) / 60_000);
  const kb = g.keyboardId ? trial?.keyboards.find(k => k.id === g.keyboardId) : undefined;
  const bitisMs = Date.parse(kb?.trialEndsAt ?? trial?.endsAt ?? '');
  const kalanMs = Number.isFinite(bitisMs) ? Math.max(0, bitisMs - oyunSimdi) : 0;
  const adSatiri = kademeMi(g.tier)
    ? { ad: klavyeAdi(g.tier, g.plus), kaldirac: kaldiracYazisi(merdivenKaldiraci(g.tier, g.plus), seciliParaDili()) }
    : null;

  useEffect(() => {
    // Web: başlık 0,55 sn sonra yayla oturur, klavye 0,15 sn'de gelir; 0,7 sn'de clang + nabız + kıvılcım.
    if (!azalt) {
      baslik.value = withDelay(550, withSpring(1, yay(HAREKET_IOS.yay.panel)));
      klavye.value = withDelay(150, withTiming(1, { duration: HAREKET_IOS.sure.arrive * 1000 }));
    }
    fx.ses('wake', { kazanc: 0.8 });
    const z = setTimeout(() => {
      fx.ses('clang', { kazanc: 0.5, perde: 1.1 });
      setNabizAni(nabizSaati());
      const c = cerceve.current;
      if (c && c.w > 0) fx.yay('spark', { x: c.x + c.w / 2, y: c.y + c.h / 2 }, 54, 1.4);
    }, 700);
    return () => clearTimeout(z);
  }, [azalt, baslik, klavye]);
  useEffect(
    () => () => {
      bitti.current = true;
    },
    [],
  );

  const baslikStili = useAnimatedStyle(() => ({
    opacity: baslik.value,
    transform: [{ scale: 1.5 - 0.5 * baslik.value }],
  }));
  const klavyeStili = useAnimatedStyle(() => ({
    opacity: klavye.value,
    transform: [{ translateY: 28 * (1 - klavye.value) }],
  }));

  /** Sunucu kuşanır; ret kendi satırıdır, burada hiçbir şey değişmez. */
  const kusan = (id: string) => {
    if (!basilabilir(kusanma)) return;
    setKusanma({ tur: 'gidiyor' });
    kus(id, (_yol, govde) => klavyeKusanGonder(govde, skDil())).then(sonuc => {
      if (bitti.current) return;
      if (sonuc.tur === 'kusandi') {
        fx.ses('thock', { kazanc: 0.8 });
        qc.invalidateQueries({ queryKey: [DENEME_YOL_ANAHTARI, uid] });
        bitir();
        return;
      }
      setKusanma({ tur: 'sonuc', sonuc });
    });
  };

  const tierAdi = kademeAdi(g.tier);
  const ret = satir(kusanma);
  return (
    <View
      testID="deneme-toren-acilim"
      style={[s.tam, { backgroundColor: alfa(`#${t.tarif.derinlik.hex}`, 0.92) }]}
      accessibilityLabel={denemeTf('sk.deneme.acilim.aria', 'Trial %@ unlocked', tierAdi)}
    >
      <View style={s.sutun}>
        <SkYazi rol="etiket" renk={r.soluk} tekSatir>
          {g.replay
            ? denemeT('sk.deneme.acilim.replay', 'TRIAL REPLAY · FIVE MINUTES')
            : denemeTf('sk.deneme.acilim.dakika', 'MINUTE %d · TRIAL KEYBOARD UNLOCKED', dakika)}
        </SkYazi>
        <Animated.View style={baslikStili}>
          <SkYazi rol="kartBasligi" renk={r.vurgu} tekSatir style={s.baslik}>
            {tierAdi}
          </SkYazi>
        </Animated.View>
        <Animated.View style={[s.sanat, klavyeStili]}>
          <SkKlavyeSanati
            kademe={sanatKademesi(g.tier)}
            uyanik
            uyanmaAni={null}
            koken={null}
            basildi={() => undefined}
            nabizAni={nabizAni}
            cerceve={c => (cerceve.current = c)}
          />
        </Animated.View>
        <SkYazi rol="satirMetni" renk={alfa(r.vurgu, 0.9)} style={s.ortaUst12}>
          {gorunumSatiri(g.tier)}
        </SkYazi>
        {adSatiri ? (
          <View style={s.adSatiri}>
            <SkYazi rol="satirMetni" renk={r.soluk} mono>
              {adSatiri.ad}
            </SkYazi>
            <SkYazi rol="satirMetni" renk={r.vurgu} mono style={s.kalin}>
              {adSatiri.kaldirac}
            </SkYazi>
          </View>
        ) : null}
        <View style={s.kalanSatiri}>
          <SkYazi rol="satirMetni" renk={r.soluk} mono>
            {denemeTf('sk.deneme.acilim.kalan', 'Fun modules only · %@ left', sureMetni(kalanMs))}
          </SkYazi>
          <SkBilgiDugmesi kimlik="trial.unlock" />
        </View>
        <View style={s.dugmeler}>
          {ret ? (
            <SkYazi testID="deneme-kusan-satir" rol="satirMetni" renk={r.kor} style={s.orta}>
              {satirMetni(ret)}
            </SkYazi>
          ) : null}
          <View style={s.dugmeSirasi}>
            {g.keyboardId && dugmeVar(kusanma) ? (
              <Dugme
                testID="deneme-kusan"
                metin={denemeT('sk.deneme.acilim.kusan', 'Equip it')}
                birincil
                soluk={kusanma.tur === 'gidiyor'}
                bas={() => kusan(g.keyboardId as string)}
              />
            ) : null}
            <Dugme testID="deneme-sonra" metin={denemeT('sk.deneme.acilim.sonra', 'Later')} birincil={false} bas={bitir} />
          </View>
        </View>
      </View>
    </View>
  );
};

// ── Bitiş (web TrialEndCinematic) ──────────────────────────────────────────────────────────

type Faz = 0 | 1 | 2 | 3; // çatlak · yanma · SK·AI · sonraki
const CATLAK_MS = 1000;
const AI_MS = 2700;
const SONRAKI_MS = 4300;
const DAKTILO_MS = 26;

const BitisKlavyesi: React.FC<{ tier: string; i: number; faz: Faz; azalt: boolean; konum: (i: number, c: { x: number; y: number }) => void }> = ({
  tier,
  i,
  faz,
  azalt,
  konum,
}) => {
  const r = rdl();
  const titreme = useSharedValue(0);
  const sonme = useSharedValue(0);
  useEffect(() => {
    if (azalt) return;
    const sarsi = () =>
      (titreme.value = withSequence(
        ...[-3, 3, -2, 2, 0].map(x => withTiming(x, { duration: HAREKET_IOS.sure.tapIn * 1000 })),
      ));
    sarsi();
    const z = setTimeout(sarsi, 500);
    return () => clearTimeout(z);
  }, [azalt, titreme]);
  useEffect(() => {
    if (faz < 1) return;
    sonme.value = azalt ? 1 : withDelay(i * 120, withTiming(1, { duration: HAREKET_IOS.sure.ceremony * 1000 }));
  }, [faz, i, azalt, sonme]);
  const stil = useAnimatedStyle(() => ({
    opacity: 1 - sonme.value,
    transform: [{ translateX: titreme.value }, { scale: 1 - 0.4 * sonme.value }],
  }));
  return (
    <Animated.View style={[s.bitisKlavyesi, stil]}>
      <View style={s.kucukSanat}>
        <SkKlavyeSanati
          kademe={sanatKademesi(tier)}
          uyanik
          uyanmaAni={null}
          koken={null}
          basildi={() => undefined}
          cerceve={c => konum(i, { x: c.x + c.w / 2, y: c.y + c.h / 2 })}
        />
      </View>
      <SkYazi rol="etiket" renk={r.soluk} tekSatir>
        {buyukHarf(kademeAdi(tier), 'kod')}
      </SkYazi>
    </Animated.View>
  );
};

const BitisSinemasi: React.FC<{ g: DenemeBitisi; bitir: () => void; orsaGit?: () => void }> = ({ g, bitir, orsaGit }) => {
  const r = rdl();
  const t = useTema();
  const azalt = useReducedMotion();
  const [faz, setFaz] = useState<Faz>(0);
  const [yazilan, setYazilan] = useState(0);
  /** Standard'ın sunucudaki artısı; null = okunamadı (satır çizilmez, sayı uydurulmaz). */
  const [standardArti, setStandardArti] = useState<number | null>(null);
  const konumlar = useRef(new Map<number, { x: number; y: number }>());
  const dugmeler = useSharedValue(azalt ? 1 : 0);

  useEffect(() => {
    let canli = true;
    standardArtisiOku().then(a => {
      if (canli && a.tur === 'arti') setStandardArti(a.arti);
    });
    return () => {
      canli = false;
    };
  }, []);

  // Çatlak (kalp atışı, iki titreme) → 1 sn yanma (ateş + whoosh + köz) → 2,7 sn SK·AI → 4,3 sn sonraki adımlar.
  useEffect(() => {
    fx.ses('heartbeat', { kazanc: 0.8 });
    const zs = [
      setTimeout(() => {
        setFaz(1);
        fx.ses('fire', { kazanc: 0.7 });
        fx.ses('whoosh', { kazanc: 0.5 });
        konumlar.current.forEach(n => fx.yay('ember', n, 14, 1.2));
      }, CATLAK_MS),
      setTimeout(() => setFaz(2), AI_MS),
      setTimeout(() => {
        setFaz(3);
        if (!azalt) dugmeler.value = withSpring(1, yay(HAREKET_IOS.yay.panel));
        fx.ses('chime', { kazanc: 0.5 });
      }, SONRAKI_MS),
    ];
    return () => zs.forEach(clearTimeout);
  }, [azalt, dugmeler]);

  const aiSatiri =
    standardArti == null
      ? null
      : standardArti >= 1
        ? denemeTf('sk.deneme.bitis.aiarti', 'Want them back? Reforge them. Your Standard is +%d already.', standardArti)
        : denemeT('sk.deneme.bitis.aisifir', 'Want them back? Reforge them. Your Standard is waiting at +0.');

  // SK·AI satırı daktilo (26 ms/harf, web aynı); azaltılmış harekette bir kerede.
  useEffect(() => {
    if (faz < 2 || !aiSatiri) return;
    if (azalt) {
      setYazilan(aiSatiri.length);
      return;
    }
    const z = setInterval(() => setYazilan(n => (n >= aiSatiri.length ? n : n + 1)), DAKTILO_MS);
    return () => clearInterval(z);
  }, [faz, aiSatiri, azalt]);

  const dugmeStili = useAnimatedStyle(() => ({ opacity: dugmeler.value, transform: [{ translateY: 12 * (1 - dugmeler.value) }] }));

  return (
    <View
      testID="deneme-toren-bitis"
      style={[s.tam, { backgroundColor: alfa(`#${t.tarif.derinlik.hex}`, 0.92) }]}
      accessibilityLabel={denemeT('sk.deneme.bitis.baslik', 'The trial ends')}
    >
      <ScrollView contentContainerStyle={s.bitisIcerik}>
        <SkYazi rol="etiket" renk={r.soluk} tekSatir>
          {g.replay ? denemeT('sk.deneme.bitis.besdakika', 'FIVE MINUTES UP') : denemeT('sk.deneme.bitis.dakika30', 'MINUTE 30')}
        </SkYazi>
        <SkYazi rol="kartBasligi" renk={r.vurgu} style={[s.baslik, s.orta]}>
          {denemeT('sk.deneme.bitis.baslik', 'The trial ends')}
        </SkYazi>
        <View style={s.klavyeSirasi}>
          {g.tiers.map((tier, i) => (
            <BitisKlavyesi
              key={`${tier}-${i}`}
              tier={tier}
              i={i}
              faz={faz}
              azalt={azalt}
              konum={(n, c) => konumlar.current.set(n, c)}
            />
          ))}
        </View>
        {faz >= 2 && aiSatiri ? (
          <View style={[s.aiKutu, { backgroundColor: alfa(r.kart, 0.8), borderColor: alfa(r.veri, 0.4) }]}>
            <SkYazi rol="satirMetni" renk={r.soluk}>
              {'SK·AI  '}
              <SkYazi rol="satirMetni" renk={r.veri}>
                {aiSatiri.slice(0, yazilan)}
              </SkYazi>
            </SkYazi>
          </View>
        ) : null}
        {faz === 3 ? (
          <Animated.View style={[s.dugmeSirasi, s.ust20, dugmeStili]}>
            <Dugme
              testID="deneme-orsa-git"
              metin={denemeT('sk.deneme.bitis.orsagit', 'Go to Quantum Reforge')}
              birincil
              bas={() => {
                bitir();
                orsaGit?.();
              }}
            />
            <Dugme testID="deneme-devam" metin={denemeT('sk.deneme.bitis.devam', 'Keep playing')} birincil={false} bas={bitir} />
          </Animated.View>
        ) : null}
        <View style={[s.kalanSatiri, s.ust16]}>
          <SkYazi rol="satirMetni" renk={r.soluk}>
            {denemeT('sk.deneme.bitis.kendin', 'Your own keyboards stay exactly as they are.')}
          </SkYazi>
          <SkBilgiDugmesi kimlik="trial.end" />
        </View>
      </ScrollView>
    </View>
  );
};

const s = StyleSheet.create({
  tam: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  sutun: { width: '100%', maxWidth: 540, paddingHorizontal: 16, alignItems: 'center' },
  baslik: { fontSize: 36, letterSpacing: 3.6, marginTop: 4 },
  sanat: { width: '100%', maxWidth: 440, marginTop: 16 },
  ortaUst12: { textAlign: 'center', marginTop: 12 },
  orta: { textAlign: 'center' },
  kalin: { fontWeight: '700' },
  adSatiri: { flexDirection: 'row', gap: 8, marginTop: 4 },
  kalanSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  dugmeler: { marginTop: 20, gap: 8, alignItems: 'center' },
  dugmeSirasi: { flexDirection: 'row', gap: 8 },
  dugme: { minHeight: OLCU.hedef, borderRadius: OLCU.dugmeKosesi, justifyContent: 'center', borderWidth: 1 },
  dugmeBirincil: { paddingHorizontal: 20 },
  dugmeIkincil: { paddingHorizontal: 16 },
  soluk: { opacity: 0.6 },
  bitisIcerik: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 64, paddingBottom: 32, maxWidth: 600, alignSelf: 'center' },
  klavyeSirasi: { flexDirection: 'row', alignItems: 'flex-end', gap: 24, marginTop: 24 },
  bitisKlavyesi: { alignItems: 'center', gap: 4 },
  kucukSanat: { width: 88 },
  aiKutu: { alignSelf: 'stretch', marginTop: 24, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  ust20: { marginTop: 20 },
  ust16: { marginTop: 16 },
});
