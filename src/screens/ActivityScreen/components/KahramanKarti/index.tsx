/**
 * Activity KAHRAMAN KARTI — iOS fac13623 `NewComponents/Activity/CharacterHeroCard`
 * aynası (Blok 144; Blok 138 eksiltme açığı: `a11y.relics.*` tabloda, çağıranı 0).
 *
 * Activity'nin kalbi: KARAKTER (rütbe kaşı · unvan · ustalık sicili · avatar) ·
 * YOLCULUK (seri + sanal $ pili · THE CHRONICLE anıtı) · KOLEKSİYON (kuşanılan
 * hattın 5 yuvası + relic sayacı + köprü) · doktrin cümlesi. Hesap `kahraman.ts`te.
 *
 * Veri YALNIZ gerçek kaynaktan: `/intel/progress` (`useSeriDurumu`) · cüzdan
 * (`useWallet`) · envanterin tamamı (`useUserItems`) · profil (`useProfile`) ·
 * kuşanma (`useSecimler`, iOS `identityAmbienceLine`). Okunmayan "—" (0 uydurulmaz).
 *
 * Dokunuş = iOS `SKYol` eşlemesi: avatar → profile · seri → streakHub · bakiye →
 * wallet · anıt → userStats · loadout → lfaEquipment; her biri iOS `hapticFeedback()`
 * (light) + `playEnhanced(.tab, haptic: .light)`.
 *
 * Hareket: tek-atış giriş (repeatForever YOK); halkanın nefesi iOS `AmbientBreath`
 * (4 sn) — "Hareketi azalt" açıksa hiç kurulmaz, statik ayla. Yeni rekor tek-atış
 * parıltı (iOS `EffectsSettings.glowOn` RN'de yok → yalnız "Hareketi azalt" kapısı).
 * Android farkları (DURUM): PEAK COMBO nişanı (iOS cihaz `lfaPeakCombo`; RN'de yazarı
 * yok) ve "▲ NEW" mührü (iOS `RecordsLedger`; RN'de yok) çizilmez.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { SkYazi } from '../../../../sk/kabuk/SkYazi';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import type { SkYol } from '../../../../sk/kabuk/sozlesme';
import { SifirYasasi } from '../../../../sk/sifir/sifir';
import { ZeroLaw } from '../../../../sk/ekranlar/ilerleme/kurallar';
import { cogul, cogulT, t } from '../../../../sk/ekranlar/ilerleme/dil';
import { basarimlariHesapla } from '../../../../sk/ekranlar/ilerleme/basarimlar';
import { useSeriDurumu } from '../../../../sk/ekranlar/ilerleme/durum';
import { IlerlemeIkon, ikonVarMi } from '../../../../sk/ekranlar/ilerleme/ikon';
import { inter, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { SezonIkon, saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { EsyaIkonu } from '../../../../sk/ekranlar/salon/bilesenler/EsyaIkonu';
import { HAT_RENGI } from '../../../../sk/ekranlar/salon/kimlik';
import { useSecimler } from '../../../../sk/ekranlar/salon/secimler';
import { p1xMetni, seciliParaDili } from '../../../../sk/para/sanalDolar';
import { useProfile, useWallet } from '../../../../hook/profile/profile.hook';
import { useUserItems } from '../../../../hook/inventory/inventory.hook';
import Avatar from '../../../../components/Avatar';
import { horizontalScale, moderateScale, verticalScale } from '../../../../utils/metrics';
import { ANIT_ONEKI, ORIGIN_ANAHTARI, SET_BOYU, kahramanHesapla, originDamgasi, yeniRekor, type Nisan, type Yuva } from './kahraman';

const Ikon: React.FC<{ ad: string; boy: number; renk: string }> = p =>
  ikonVarMi(p.ad) ? <IlerlemeIkon {...p} /> : <SezonIkon {...p} />;

let degradeSayaci = 0;
/** Dikey degrade zemin + degrade kenar (iOS panel: dolgu üst→alt, kenar aksan .55→.05). */
const DikeyDegrade: React.FC<{ dolgu: [string, string]; kenar?: [string, string]; kose: number }> = ({ dolgu, kenar, kose }) => {
  const id = useMemo(() => `kh${++degradeSayaci}`, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.kirp, { borderRadius: kose }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={dolgu[0]} />
            <Stop offset="1" stopColor={dolgu[1]} />
          </LinearGradient>
          {kenar ? (
            <LinearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={kenar[0]} />
              <Stop offset="1" stopColor={kenar[1]} />
            </LinearGradient>
          ) : null}
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" rx={kose} fill={`url(#${id}d)`} />
        {kenar ? <Rect x="0.5" y="0.5" width="99.5%" height="99.5%" rx={kose} fill="none" stroke={`url(#${id}k)`} strokeWidth={1} /> : null}
      </Svg>
    </View>
  );
};

/** iOS `RDLMotion.honest` — "Hareketi azalt" açıksa animasyon yok (değer yine dürüstçe görünür). */
const useHareketAzalt = (): boolean | undefined => {
  const [azalt, setAzalt] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    let canli = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(v => canli && setAzalt(!!v))
      .catch(() => canli && setAzalt(false));
    return () => {
      canli = false;
    };
  }, []);
  return azalt;
};

const KahramanKarti: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  const dil = seciliParaDili();

  // ── veri ──
  const ilerleme = useSeriDurumu(s => s.ilerleme);
  const seriOku = useSeriDurumu(s => s.oku);
  const cuzdan = useWallet();
  const profil = useProfile();
  const kalemSorgu = useUserItems();
  const yururluk = useSecimler(s => s.yururluk);
  const secimYuklendi = useSecimler(s => s.yuklendi);
  const secimYukle = useSecimler(s => s.yukle);
  const [origin, setOrigin] = useState<string | null>(null);

  // iOS `.onAppear { fetchSignalProgress(); getUserItems() }` — kartın kendi okuma nabzı.
  useEffect(() => {
    seriOku();
    if (!secimYuklendi) secimYukle();
    AsyncStorage.getItem(ORIGIN_ANAHTARI)
      .then(v => setOrigin(v))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Envanterin TAMAMI: sayfa kaldıkça çekilir (eksik sayım = yanlış "sahip değilsin").
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = kalemSorgu;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const kalemler = useMemo(
    () => (kalemSorgu.data === undefined || hasNextPage ? undefined : kalemSorgu.data.pages.flatMap(p => p.data ?? [])),
    [kalemSorgu.data, hasNextPage],
  );
  const usd = cuzdan.data?.usdBalance;
  // Ustalık sicili üç kaynak da okununca (kısmi veri eksik sayımdır).
  const basarimlar = useMemo(
    () =>
      ilerleme && kalemler && usd !== undefined
        ? basarimlariHesapla({
            ilerleme: { longestStreak: ilerleme.longestStreak, longestChainCount: ilerleme.longestChainCount, bestPeakAps: ilerleme.bestPeakAps },
            p1xBakiye: usd,
            kalemler,
          })
        : undefined,
    [ilerleme, kalemler, usd],
  );
  const h = useMemo(
    () => kahramanHesapla({ yururluk, esyalar: kalemler, ilerleme, basarimlar, origin, dil }),
    [yururluk, kalemler, ilerleme, basarimlar, origin, dil],
  );

  // iOS `stampOriginStrandIfNeeded` — bir kez, cihaza iOS adıyla.
  useEffect(() => {
    const damga = originDamgasi(origin, basarimlar);
    if (!damga) return;
    setOrigin(damga);
    AsyncStorage.setItem(ORIGIN_ANAHTARI, damga).catch(() => {});
  }, [origin, basarimlar]);

  // ── renk ──
  const altin = r('altinMetin', K.lfaGold);
  const altinCizgi = r('kimlik', K.lfaGold);
  const aksan = h.hat ? HAT_RENGI[h.hat] : r('vurgu', K.cyan);
  const vurgulu = h.kazanildi ? altin : aksan;
  const metin = r('metin', K.white);
  const soluk = r('solukIkincil', K.white40);

  // ── hareket (tek-atış giriş) ──
  const azalt = useHareketAzalt();
  const avatarGiris = useRef(new Animated.Value(0.7)).current;
  const bloom = useRef(new Animated.Value(0)).current;
  const baslikGiris = useRef(new Animated.Value(0)).current;
  const loadoutGiris = useRef(new Animated.Value(0)).current;
  const nefes = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    if (azalt === undefined) return;
    if (azalt) {
      [avatarGiris, bloom, baslikGiris, loadoutGiris].forEach(v => v.setValue(1));
      return;
    }
    const varis = (v: Animated.Value, gecikme: number) =>
      Animated.timing(v, { toValue: 1, duration: 450, delay: gecikme, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    const giris = Animated.parallel([
      Animated.spring(avatarGiris, { toValue: 1, damping: 12, stiffness: 158, useNativeDriver: true }),
      Animated.timing(bloom, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      varis(baslikGiris, 120),
      varis(loadoutGiris, 300),
    ]);
    // iOS `AmbientBreath(screenKey: "activity.heroRing")` — 4 sn periyot, ±%5 opaklık.
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(nefes, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(nefes, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    giris.start();
    dongu.start();
    return () => {
      giris.stop();
      dongu.stop();
    };
  }, [azalt, avatarGiris, bloom, baslikGiris, loadoutGiris, nefes]);

  // ── anıt: yeni rekor (iOS `detectNewCarveOnce`) ──
  const [yanan, setYanan] = useState<Nisan['anahtar'] | null>(null);
  const parilti = useRef(new Animated.Value(0)).current;
  const anitBakildi = useRef(false);
  const parlama = useRef<Animated.CompositeAnimation | undefined>(undefined);
  const takili = useRef(true);
  // iOS `DeedsMonument.onDisappear`: ekran dışında parıltı takılı kalmasın (snap).
  useEffect(
    () => () => {
      takili.current = false;
      parlama.current?.stop();
    },
    [],
  );
  useEffect(() => {
    if (anitBakildi.current || !ilerleme || h.nisanlar.length === 0 || azalt === undefined) return;
    anitBakildi.current = true;
    const nisanlar = h.nisanlar;
    AsyncStorage.multiGet(nisanlar.map(n => ANIT_ONEKI + n.anahtar))
      .then(ciftler => {
        const taban: Record<string, number | undefined> = {};
        ciftler.forEach(([k, v]) => {
          const n = v === null ? NaN : Number(v);
          taban[k.slice(ANIT_ONEKI.length)] = Number.isFinite(n) ? n : undefined;
        });
        const yukselen = yeniRekor(nisanlar, taban);
        AsyncStorage.multiSet(nisanlar.map(n => [ANIT_ONEKI + n.anahtar, String(n.ham)])).catch(() => {});
        if (!yukselen || azalt || !takili.current) return;
        setYanan(yukselen);
        parilti.setValue(1);
        parlama.current = Animated.timing(parilti, { toValue: 0, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true });
        parlama.current.start();
      })
      .catch(() => {});
  }, [ilerleme, h.nisanlar, azalt, parilti]);

  const dokun = (yol: SkYol) => {
    fx.his('light');
    fx.eylem('tab', 'light');
    yolYurut(yol, navigation as never);
  };

  // ── metinler ──
  const kullanici = profil.data?.username ?? '';
  const seriDeger = h.seri === null ? SifirYasasi.unknownTight : h.seri > 0 ? String(h.seri) : SifirYasasi.dayOne.split(' ')[0];
  const seriBirim = h.seri === null ? '' : h.seri > 0 ? cogul('hero.streak.unit', h.seri) : SifirYasasi.dayOne.split(' ').slice(1).join(' ');
  const seriSesi = h.seri === null ? t('sk.m3.durum.soruluyor') : ZeroLaw.daysVoice(h.seri);
  const bakiye = usd === undefined ? SifirYasasi.unknownTight : p1xMetni(usd, dil);
  const sayac = h.sahipSayisi === undefined ? SifirYasasi.unknownTight : h.sahipSayisi > 0 ? `${h.sahipSayisi}/${SET_BOYU}` : SifirYasasi.notYet;
  const sayacSesi =
    h.sahipSayisi === undefined
      ? t('sk.m3.durum.soruluyor')
      : h.sahipSayisi > 0
        ? cogulT('a11y.relics.owned', h.sahipSayisi, SET_BOYU)
        : t('a11y.relics.zero');

  const onem = (a: number) => saydam(vurgulu, a);
  const kayma = (v: Animated.Value, mesafe: number) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [mesafe, 0] }) }] });

  return (
    <View style={s.dis}>
      <View testID="kahraman-karti" style={[s.panel, { shadowColor: aksan }]}>
        <DikeyDegrade
          kose={moderateScale(24)}
          dolgu={[r('derinlik', K.black, 0.45), r('zemin', K.black, 0.45)]}
          kenar={[saydam(aksan, 0.55), saydam(aksan, 0.05)]}
        />

        {/* Doktrin kaşı + unvan + ustalık sicili */}
        <Animated.View style={[s.ortaSutun, kayma(baslikGiris, verticalScale(-6))]}>
          <SkYazi rol="satir" renk={saydam(vurgulu, h.kazanildi ? 0.85 : 0.75)}>
            {h.rutbe}
          </SkYazi>
          <Text
            style={[inter(32, 'black'), s.unvan, { color: h.kazanildi ? altin : metin, textShadowColor: onem(0.5) }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {h.unvan}
          </Text>
          {h.ustalik ? (
            <SkYazi rol="satir" renk={saydam(vurgulu, 0.7)}>
              {h.ustalik}
            </SkYazi>
          ) : null}
        </Animated.View>

        {/* Avatar — doktrin halkası + prestij çerçevesi (İŞLEV #6: → Profile) */}
        <Pressable
          testID="kahraman-avatar"
          accessibilityRole="button"
          accessibilityLabel={kullanici ? `@${kullanici}` : undefined}
          onPress={() => dokun('profile')}
          style={({ pressed }) => [s.avatarKutu, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              s.aura,
              {
                backgroundColor: saydam(aksan, 0.3),
                opacity: bloom.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
                transform: [{ scale: bloom.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.6] }) }],
              },
            ]}
          />
          <Animated.View style={[s.halka126, { borderColor: saydam(aksan, 0.25), transform: [{ scale: avatarGiris }] }]} />
          {h.kazanildi ? (
            <Animated.View
              testID="kahraman-prestij"
              style={[
                s.halka136,
                {
                  borderColor: altinCizgi,
                  shadowColor: altinCizgi,
                  opacity: avatarGiris.interpolate({ inputRange: [0.7, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
                  transform: [{ scale: avatarGiris }],
                },
              ]}
            >
              {[0, 1, 2, 3].map(i => (
                <View key={i} style={[s.tasKutu, { transform: [{ rotate: `${i * 90 + 45}deg` }] }]}>
                  <View style={[s.tas, { backgroundColor: altinCizgi }]} />
                </View>
              ))}
            </Animated.View>
          ) : null}
          <Animated.View style={{ transform: [{ scale: avatarGiris }] }}>
            <Avatar size={moderateScale(104)} />
            <View
              pointerEvents="none"
              style={[
                s.halka112,
                {
                  borderColor: h.kazanildi ? altinCizgi : aksan,
                  borderWidth: h.hat === null ? moderateScale(1.5) : h.kazanildi ? moderateScale(3) : moderateScale(2.5),
                },
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                s.halka120,
                {
                  borderColor: h.kazanildi ? altinCizgi : aksan,
                  opacity: nefes.interpolate({ inputRange: [0, 1], outputRange: [0.05, 0.15] }),
                },
              ]}
            />
          </Animated.View>
        </Pressable>

        <Animated.Text style={[mono(12, '600'), s.kullanici, { color: saydam(metin, 0.6), opacity: baslikGiris }]}>
          {kullanici ? `@${kullanici}` : ' '}
        </Animated.Text>

        {/* Yolculuk — seri + sanal $ (her pil kendi salonuna) */}
        <Animated.View style={[s.piller, { opacity: baslikGiris }]}>
          <Pressable testID="kahraman-seri-dugme" accessibilityRole="button" onPress={() => dokun('streakHub')}>
            <View testID="kahraman-seri" accessible accessibilityLabel={seriSesi} style={s.pil}>
              <Ikon ad="flame.fill" boy={moderateScale(12)} renk={aksan} />
              <Text style={[mono(16, '900'), { color: metin }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
                {seriDeger}
              </Text>
              {seriBirim ? (
                <SkYazi rol="satir" renk={soluk}>
                  {seriBirim}
                </SkYazi>
              ) : null}
            </View>
          </Pressable>
          <Pressable testID="kahraman-bakiye" accessibilityRole="button" onPress={() => dokun('wallet')} style={s.pil}>
            <Ikon ad="seal.fill" boy={moderateScale(12)} renk={aksan} />
            {/* GEREK-0084 — tam bakiye sığmazsa küçülür, kısalmaz. */}
            <Text style={[mono(16, '900'), s.bakiye, { color: metin }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
              {bakiye}
            </Text>
          </Pressable>
        </Animated.View>

        {/* THE CHRONICLE — ≥ 2 gerçek nişan varsa (İŞLEV #6: → User Stats) */}
        {h.nisanlar.length >= 2 ? (
          <Animated.View style={[s.tamGenislik, { opacity: baslikGiris }]}>
            <Pressable testID="kahraman-anit" accessibilityRole="button" onPress={() => dokun('userStats')}>
              <Anit nisanlar={h.nisanlar} renk={h.kazanildi ? altinCizgi : aksan} kazanildi={h.kazanildi} yanan={yanan} parilti={parilti} />
            </Pressable>
          </Animated.View>
        ) : null}

        {/* Loadout — kuşanılan hattın yuvaları + set ilerlemesi (→ LFA Equipment) */}
        <Pressable
          testID="kahraman-loadout"
          accessibilityRole="button"
          onPress={() => dokun('lfaEquipment')}
          style={({ pressed }) => [s.loadout, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
        >
          <View style={s.loadoutBas}>
            <SkYazi rol="satir" renk={saydam(aksan, 0.8)}>
              {t('activity.hero.loadout')}
            </SkYazi>
            <View style={s.esnek} />
            <Text
              testID="kahraman-relic-sayaci"
              accessibilityLabel={sayacSesi}
              style={[mono(9, '900'), { color: h.sahipSayisi === SET_BOYU ? altin : soluk }]}
            >
              {sayac}
            </Text>
            <Ikon ad="chevron.right" boy={moderateScale(8)} renk={saydam(aksan, 0.6)} />
          </View>
          <View style={s.yuvalar}>
            {h.yuvalar.map((y, i) => (
              <YuvaKutusu key={y.kod} yuva={y} sira={i} aksan={aksan} r={r} giris={loadoutGiris} azalt={azalt === true} />
            ))}
          </View>
          <Animated.Text
            style={[
              mono(7, h.altSatir.kopru ? '900' : '700'),
              s.altSatir,
              { color: h.altSatir.kopru ? saydam(aksan, 0.85) : saydam(soluk, 0.7), opacity: loadoutGiris },
            ]}
          >
            {h.altSatir.metin}
          </Animated.Text>
        </Pressable>

        {/* Doktrin felsefesi · kuşanılmamışta davet ([K] unvanlar EN kalır) */}
        <Animated.Text
          style={[
            h.doktrin ? inter(11, 'medium') : inter(10, 'medium'),
            h.doktrin ? s.italik : null,
            s.doktrin,
            { color: soluk, opacity: loadoutGiris, paddingHorizontal: horizontalScale(h.doktrin ? 20 : 24) },
          ]}
        >
          {h.doktrin ?? t('identity.loadout.cta.earn')}
        </Animated.Text>
      </View>
    </View>
  );
};

/** Tek yuva — sahip → eşya ikonu (aksan çerçeve) · değil → kilit silüeti · okunmadı → boş nötr. */
const YuvaKutusu: React.FC<{ yuva: Yuva; sira: number; aksan: string; r: ReturnType<typeof useRenk>; giris: Animated.Value; azalt: boolean }> = ({
  yuva,
  sira,
  aksan,
  r,
  giris,
  azalt,
}) => {
  const v = useRef(new Animated.Value(azalt ? 1 : 0)).current;
  useEffect(() => {
    if (azalt) {
      v.setValue(1);
      return;
    }
    let yay: Animated.CompositeAnimation | undefined;
    const id = giris.addListener(({ value }) => {
      if (value >= 1) {
        yay = Animated.spring(v, { toValue: 1, delay: 50 + sira * 60, damping: 10, stiffness: 247, useNativeDriver: true });
        yay.start();
        giris.removeListener(id);
      }
    });
    // Ekrandan çıkınca tek-atış yay takılı kalmasın (iOS onDisappear snap).
    return () => {
      giris.removeListener(id);
      yay?.stop();
    };
  }, [azalt, giris, sira, v]);
  const soluk = r('solukIkincil', K.white40);
  return (
    <Animated.View
      testID={`kahraman-yuva-${yuva.sahip === undefined ? 'bilinmiyor' : yuva.sahip ? 'sahip' : 'kilitli'}`}
      style={[
        s.yuva,
        {
          backgroundColor: yuva.sahip ? saydam(aksan, 0.12) : r('girdi', K.h00000044, 0.42),
          borderColor: yuva.sahip ? saydam(aksan, 0.6) : saydam(soluk, 0.2),
          shadowColor: aksan,
        },
        yuva.sahip ? s.yuvaParlak : s.golgesiz,
        {
          opacity: v,
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
        },
      ]}
    >
      {yuva.sahip ? (
        <EsyaIkonu imageUrl={yuva.imageUrl ?? null} itemCode={yuva.kod} boy={moderateScale(34)} />
      ) : yuva.sahip === false ? (
        <Ikon ad="lock.fill" boy={moderateScale(12)} renk={saydam(soluk, 0.4)} />
      ) : null}
    </Animated.View>
  );
};

/** THE CHRONICLE — taş panelde kazıma bantları + nişan sayısıyla genişleyen kaide. */
const Anit: React.FC<{ nisanlar: Nisan[]; renk: string; kazanildi: boolean; yanan: Nisan['anahtar'] | null; parilti: Animated.Value }> = ({
  nisanlar,
  renk,
  kazanildi,
  yanan,
  parilti,
}) => {
  const r = useRenk();
  const metin = r('metin', K.white);
  const soluk = r('solukIkincil', K.white40);
  return (
    <View style={s.anit}>
      <SkYazi rol="satir" renk={saydam(renk, 0.7)}>
        {t('activity.hero.chronicle')}
      </SkYazi>
      <View style={s.anitGovde}>
        <View style={[s.anitTas, { borderColor: saydam(renk, kazanildi ? 0.5 : 0.28), shadowColor: renk }, kazanildi ? s.anitParlak : s.golgesiz]}>
          <DikeyDegrade kose={moderateScale(12)} dolgu={[r('derinlik', K.black, 0.5), saydam(renk, kazanildi ? 0.12 : 0.06)]} />
          {nisanlar.map((n, i) => (
            <View key={n.anahtar}>
              {i > 0 ? <View style={[s.devre, kazanildi ? s.duz : s.kesikli, { borderColor: saydam(renk, 0.16) }]} /> : null}
              <View testID={`kahraman-nisan-${n.anahtar}`} style={s.bant}>
                {n.anahtar === yanan ? (
                  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.bantParilti, { backgroundColor: saydam(renk, 0.22), opacity: parilti }]} />
                ) : null}
                <View style={s.run}>
                  <Ikon ad={n.glif} boy={moderateScale(9)} renk={saydam(renk, n.anahtar === yanan ? 0.95 : 0.6)} />
                </View>
                <Text style={[mono(12, '900'), s.oyma, { color: saydam(metin, 0.92), textShadowColor: r('golge', K.black, 0.5) }]}>{n.deger}</Text>
                <SkYazi rol="satir" renk={saydam(soluk, 0.85)}>
                  {n.etiket}
                </SkYazi>
                <View style={s.esnek} />
              </View>
            </View>
          ))}
        </View>
        {/* Kaide — nişan biriktikçe genişler (iOS ThronePlinth: 72 + 20 × nişan). */}
        <View
          style={[
            s.kaide,
            {
              width: moderateScale(72 + nisanlar.length * 20),
              backgroundColor: saydam(renk, kazanildi ? 0.2 : 0.12),
              borderColor: saydam(renk, kazanildi ? 0.45 : 0.24),
            },
          ]}
        />
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  dis: { paddingHorizontal: horizontalScale(16), paddingTop: verticalScale(16) },
  panel: {
    alignItems: 'center',
    gap: verticalScale(12),
    paddingVertical: verticalScale(20),
    paddingHorizontal: horizontalScale(16),
    borderRadius: moderateScale(24),
    shadowOpacity: 0.18,
    shadowRadius: moderateScale(18),
    shadowOffset: { width: 0, height: moderateScale(8) },
    elevation: 6,
  },
  ortaSutun: { alignItems: 'center', gap: verticalScale(2) },
  unvan: { textShadowRadius: moderateScale(14), textShadowOffset: { width: 0, height: 0 } },
  avatarKutu: { height: moderateScale(128), width: moderateScale(180), alignItems: 'center', justifyContent: 'center' },
  aura: { position: 'absolute', width: moderateScale(180), height: moderateScale(180), borderRadius: moderateScale(90) },
  halka126: { position: 'absolute', width: moderateScale(126), height: moderateScale(126), borderRadius: moderateScale(63), borderWidth: 1 },
  halka136: {
    position: 'absolute',
    width: moderateScale(136),
    height: moderateScale(136),
    borderRadius: moderateScale(68),
    borderWidth: moderateScale(1.5),
    shadowOpacity: 0.5,
    shadowRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tasKutu: { position: 'absolute', width: moderateScale(136), height: moderateScale(136), alignItems: 'center' },
  tas: { width: moderateScale(7), height: moderateScale(7), marginTop: moderateScale(-3.5), transform: [{ rotate: '45deg' }] },
  halka112: {
    position: 'absolute',
    left: moderateScale(-4),
    top: moderateScale(-4),
    width: moderateScale(112),
    height: moderateScale(112),
    borderRadius: moderateScale(56),
  },
  halka120: {
    position: 'absolute',
    left: moderateScale(-8),
    top: moderateScale(-8),
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    borderWidth: 3,
  },
  kullanici: { letterSpacing: 1 },
  piller: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(20) },
  pil: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(6) },
  bakiye: { flexShrink: 1 },
  tamGenislik: { alignSelf: 'stretch' },
  loadout: { alignSelf: 'stretch', gap: verticalScale(6), paddingTop: verticalScale(2) },
  loadoutBas: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(4) },
  esnek: { flex: 1 },
  yuvalar: { flexDirection: 'row', justifyContent: 'center', gap: horizontalScale(8) },
  yuva: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(8),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowRadius: moderateScale(5),
  },
  altSatir: { letterSpacing: 1.5, textAlign: 'center' },
  italik: { fontStyle: 'italic' },
  doktrin: { textAlign: 'center' },
  anit: { alignItems: 'center', gap: verticalScale(6) },
  anitGovde: { alignSelf: 'stretch', alignItems: 'center', paddingHorizontal: horizontalScale(16) },
  anitTas: {
    alignSelf: 'stretch',
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    shadowRadius: moderateScale(10),
  },
  devre: { height: 0, borderTopWidth: 1, marginHorizontal: horizontalScale(8) },
  bant: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(8), paddingVertical: verticalScale(4), paddingHorizontal: horizontalScale(4) },
  bantParilti: { borderRadius: moderateScale(6) },
  kirp: { overflow: 'hidden' },
  yuvaParlak: { shadowOpacity: 0.6 },
  anitParlak: { shadowOpacity: 0.28 },
  golgesiz: { shadowOpacity: 0 },
  duz: { borderStyle: 'solid' },
  kesikli: { borderStyle: 'dashed' },
  run: { width: moderateScale(14), alignItems: 'center' },
  oyma: { textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  kaide: { height: moderateScale(9), marginTop: moderateScale(-1), borderWidth: 1, borderBottomLeftRadius: moderateScale(2), borderBottomRightRadius: moderateScale(2) },
});

export default KahramanKarti;
