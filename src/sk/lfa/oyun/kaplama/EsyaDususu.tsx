/**
 * Eşya düşüşü kartı (Blok 569, X137; iOS `ItemDropPopup.swift`) — Omegatsu kartı kapandıktan 0,18 sn sonra, drop
 * düşen oyuncunun «bununla ne yapacağım» kapısı (iOS B1). Sayılar ve zamanlama `drop.ts`te, iOS'a çivili.
 *
 * Tören (kart türleri): karartma (0,28) → üst saç teli (0,05) + çizgi saat yönünde (0,10, `ceremony`) → kademe etiketi
 * ve Ancient/Primal ışını (0,12) → hale (0,15) → 0,55'te ikon KARALTI olarak iner (celebrations açıksa) ve tier ışık
 * dikişi basamak basamak parlar → REVEAL: dikiş ikiye açılır, karaltı yanar, ölçek 1,04 tepe, parçacıklar doğar, hale
 * nefesi → ad + set şeridi + envanter köprüsü (+0,20) → köşe taşları (+0,55) → kendiliğinden kapanış (tablo + beklenti).
 * Dokunuş (karartma, kart) = kapat; köprü satırı = önce kapat, sonra envanter (iOS `AchievementCTA` dersi).
 * `basic` toast'ı bileşende var; Omegatsu host'u onu hiç açmaz (iOS `DropType.from` `.basic` döndürmez).
 *
 * Bilinen farklar: ses yok (`AmbienceManager.duck` dahil) · karaltı `colorMultiply` yerine ikonun üstünde koyu katman,
 * aksan kenar ışığı yok · dikiş `plusLighter` yerine düz opaklık · toast `ultraThinMaterial`ı yok (gölgeler `boxShadow`) ·
 * çizgi çizimi (trim) JS sürücüsünde tek atış (SVG `strokeDashoffset`) · yerel piksel sanatı yok → sunucu `imageUrl`,
 * yoksa iOS'un yedek glifi.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Text } from '../../../harf/Metin';
import { SkYazi } from '../../../kabuk/SkYazi';
import { useSkDurum } from '../../../kabuk/durum';
import { yolYurut } from '../../../kabuk/yol';
import { renkDizesi, useTema } from '../../../tema';
import { HAREKET_IOS } from '../../../tema/tokens';
import { yay as yayDonustur } from '../../../tema/roller';
import { renk as adliRenk } from '../../../ekranlar/rehber/renk';
import { efektDegerleri } from '../../../ekranlar/ayarlar/efekt';
import type { EsyaKademesi } from '../../../ekranlar/defterler/sicil/envanter';
import { TierCercevesi } from '../../../ekranlar/defterler/kanit/TierCercevesi';
import { fx } from '../../../fx/fx';
import { oyunT } from '../dil';
import { iosGolgesi } from './sonuc';
import { durust, useHareketKapisi, PANEL_YAYI, type HareketKapisi } from '../hareket';
import {
  KART_TURLERI, OLCU, PARCACIK, ZAMAN, acilisHaptigi, beklentiSuresi, dikisBasamaklari, dikisHaptigi, parcacikSayisi,
  parcaciklarUret, setIlerlemesi, type DropTuru, type KartTuru,
} from './drop';

const sn = (s: number) => s * 1000;
const hex = (renk: string) => renk.slice(1, 7);

export type EsyaDususuProps = {
  tur: DropTuru;
  ad: string;
  itemCode?: string | null;
  imageUrl?: string | null;
  kademe: EsyaKademesi;
  /** iOS `ownedCodes` (quantity > 0); `null` = liste hiç okunmadı (şerit çizilmez). */
  sahip: ReadonlySet<string> | null;
  /** iOS `onDismiss` — kart kendi çıkışını bitirince (0,28 sn) çağrılır. */
  kapandi: () => void;
  /** iOS `onOpenInventory`; `false` → köprü düz yazı (tıklanamaz), iOS `nil` davranışı. */
  envanterKapisi?: boolean;
};

export const EsyaDususu: React.FC<EsyaDususuProps> = props =>
  props.tur === 'basic' ? <Toast {...props} /> : <Kart {...props} tur={props.tur} />;

// ── Ortak: tek seferlik kapanış ve zamanlayıcılar ─────────────────────────────────────────────

const useZamanlayici = () => {
  const liste = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => liste.current.forEach(clearTimeout), []);
  return (s: number, f: () => void) => {
    if (s === 0) f();
    else liste.current.push(setTimeout(f, sn(s)));
  };
};

// ── Kart (Normal / Paragon / Ancient / Primal) ───────────────────────────────────────────────

const Kart: React.FC<EsyaDususuProps & { tur: KartTuru }> = ({ tur, ad, imageUrl, kademe, itemCode, sahip, kapandi, envanterKapisi = true }) => {
  const tema = useTema();
  const r = tema.renk;
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const t = KART_TURLERI[tur];
  const aksan = adliRenk(t.aksan, tema);
  const { az, hareket } = useHareketKapisi();
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };
  const sonra = useZamanlayici();
  const e = useMemo(() => efektDegerleri(), []);
  const a = beklentiSuresi(tur, e.celebrations);
  const revealSn = ZAMAN.revealSn + a;
  const fxI = Math.min(e.intensity, 1);
  const set = useMemo(() => setIlerlemesi(itemCode, sahip), [itemCode, sahip]);
  const parcaciklar = useMemo(() => parcaciklarUret(parcacikSayisi(tur)), [tur]);

  const v = useRef({
    karartma: new Animated.Value(0),
    sacTeli: new Animated.Value(0),
    cizgi: new Animated.Value(0),
    etiket: new Animated.Value(0),
    isinOlcek: new Animated.Value(0),
    isin: new Animated.Value(0),
    hale: new Animated.Value(0),
    olcek: new Animated.Value(ZAMAN.ikon.baslangicOlcek),
    ikon: new Animated.Value(0),
    karalti: new Animated.Value(0),
    dikis: new Animated.Value(0),
    acilim: new Animated.Value(0),
    metin: new Animated.Value(0),
    tas: new Animated.Value(0),
    parcacik: new Animated.Value(0),
  }).current;
  const [metinVar, setMetinVar] = useState(false);
  const [parcacikVar, setParcacikVar] = useState(false);
  const [kartBoyu, setKartBoyu] = useState<{ w: number; h: number } | null>(null);
  const kapandiMi = useRef(false);

  const zaman = (x: Animated.Value, to: number, s: number, easing: (t: number) => number, gecikme = 0, yolAlir = false) =>
    durust(x, to, kapi.current, () => Animated.timing(x, { toValue: to, duration: sn(s), delay: sn(gecikme), easing, useNativeDriver: true }), yolAlir);
  const yayla = (x: Animated.Value, to: number, y: { response: number; dampingFraction: number }, gecikme = 0) =>
    durust(x, to, kapi.current, () => Animated.spring(x, { toValue: to, ...yayDonustur(y), delay: sn(gecikme), useNativeDriver: true }));
  const bas = (...anim: (Animated.CompositeAnimation | null)[]) => anim.forEach(x => x?.start());
  const kolay = Easing.out(Easing.ease);

  useEffect(() => {
    for (const h of acilisHaptigi(tur)) sonra(h.sn, () => fx.his(h.his));
    bas(zaman(v.karartma, t.karartma, ZAMAN.karartmaSn, Easing.in(Easing.ease)));
    bas(zaman(v.sacTeli, 1, HAREKET_IOS.sure.arrive, kolay, ZAMAN.sacTeliGecikmeSn, true));
    // Çizgi trim'i SVG yolunda: JS sürücüsü (tek atış, `ceremony` 0,9 sn; Reduce Motion 0,12 easeInOut).
    if (kapi.current.hareket) {
      const az0 = kapi.current.az;
      Animated.timing(v.cizgi, {
        toValue: 1, duration: sn(az0 ? 0.12 : HAREKET_IOS.sure.ceremony), delay: sn(ZAMAN.cizgiGecikmeSn),
        easing: az0 ? Easing.inOut(Easing.ease) : kolay, useNativeDriver: false,
      }).start();
    } else v.cizgi.setValue(1);
    bas(zaman(v.etiket, 1, ZAMAN.etiket.sureSn, kolay, ZAMAN.etiket.gecikmeSn));
    if (t.isin) {
      v.isin.setValue(ZAMAN.isin.opaklik);
      bas(yayla(v.isinOlcek, 1, ZAMAN.isin.yay, ZAMAN.isin.gecikmeSn));
      sonra(ZAMAN.isin.inisSn, () => bas(zaman(v.isin, ZAMAN.isin.inisOpaklik, HAREKET_IOS.sure.arrive, kolay, 0, true)));
    }
    bas(zaman(v.hale, 1, ZAMAN.hale.sureSn, kolay, ZAMAN.hale.gecikmeSn));
    // Karaltı fazı: beklenti > 0 iken ikon söndürülmüş iner.
    v.karalti.setValue(a > 0 ? 1 : 0);
    bas(yayla(v.olcek, 1, ZAMAN.ikon.yay, ZAMAN.ikon.anSn));
    bas(zaman(v.ikon, 1, ZAMAN.ikon.opaklikSn, kolay, ZAMAN.ikon.anSn));

    if (a > 0) {
      dikisBasamaklari(tur, a).forEach((b, i) => {
        bas(zaman(v.dikis, b.opaklik * fxI, ZAMAN.dikisSn, kolay, b.sn));
        sonra(b.sn, () => !kapandiMi.current && fx.his(dikisHaptigi(i)));
      });
      if (tur === 'primalAncient' && e.flashes) {
        bas(zaman(v.hale, ZAMAN.primalNefes.hedef, ZAMAN.primalNefes.sureSn, Easing.in(Easing.ease), revealSn - ZAMAN.primalNefes.onceSn));
      }
      sonra(revealSn, () => {
        if (kapandiMi.current) return;
        bas(zaman(v.acilim, 1, ZAMAN.reveal.dikisSn, kolay), zaman(v.dikis, 0, ZAMAN.reveal.dikisSn, kolay));
        bas(zaman(v.karalti, 0, HAREKET_IOS.sure.reveal, kolay, 0, true));
        setParcacikVar(true);
        const tepe = yayla(v.olcek, ZAMAN.reveal.tepe, ZAMAN.reveal.yay);
        const otur = durust(v.olcek, 1, kapi.current, () => Animated.spring(v.olcek, { toValue: 1, ...PANEL_YAYI, useNativeDriver: true }));
        bas(tepe);
        sonra(ZAMAN.reveal.oturmaGecikmeSn, () => bas(otur));
        if (e.flashes) {
          bas(zaman(v.hale, 1 + ZAMAN.reveal.haleCarpan * fxI, ZAMAN.reveal.haleSn, Easing.in(Easing.ease)));
          sonra(ZAMAN.reveal.haleDonusGecikmeSn, () => bas(zaman(v.hale, 1, HAREKET_IOS.sure.settle, kolay)));
        }
      });
    } else {
      sonra(ZAMAN.ikon.anSn, () => setParcacikVar(true));
    }
    sonra(revealSn + ZAMAN.metinGecikmeSn, () => {
      setMetinVar(true);
      bas(zaman(v.metin, 1, HAREKET_IOS.sure.settle, kolay));
    });
    if (t.tasOpaklik > 0) bas(zaman(v.tas, t.tasOpaklik, HAREKET_IOS.sure.settle, kolay, revealSn + ZAMAN.tasGecikmeSn));
    sonra(t.kapanisSn + a, kapat);
    // Bir drop = bir kart: tören mount'ta bir kez kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Parçacıklar doğunca tek atış dışa savrulur (`easeOut 1,5`).
  useEffect(() => {
    if (parcacikVar) bas(zaman(v.parcacik, 1, PARCACIK.sureSn, kolay, 0, true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parcacikVar]);

  /** iOS `dismissNow`: tek sefer; `light`; `reveal` ile söner, ölçek 0,96; 0,28 sn sonra `onDismiss`. */
  function kapat() {
    if (kapandiMi.current) return;
    kapandiMi.current = true;
    fx.his('light');
    const k = kapi.current;
    const cik = (x: Animated.Value, to: number) =>
      durust(x, to, k, () => Animated.timing(x, { toValue: to, duration: sn(HAREKET_IOS.sure.reveal), easing: kolay, useNativeDriver: true }));
    bas(cik(v.karartma, 0), cik(v.olcek, ZAMAN.kapat.olcek), cik(v.metin, 0), cik(v.etiket, 0), cik(v.ikon, 0), cik(v.isin, 0), cik(v.hale, 0), cik(v.dikis, 0));
    sonra(ZAMAN.kapat.sonraSn, kapandi);
  }

  /** iOS B1 köprüsü: önce kapanış, sonra envanter; çekmece açıksa önce o kapanır (0,32 sn sonra rota). */
  const envantereGit = () => {
    kapat();
    const git = () => yolYurut('inventory', navigation);
    const durum = useSkDurum.getState();
    if (durum.cekmeceAcik) {
      durum.cekmeceKapat();
      setTimeout(git, 320);
    } else git();
  };

  const cerceveBoyu = t.primal ? 'hero' : 'large';
  const cizgiCevre = kartBoyu ? 2 * (kartBoyu.w + kartBoyu.h) : 0;
  return (
    <View testID="lfa-drop" style={styles.kok} pointerEvents="box-none">
      <Pressable testID="lfa-drop-karartma" style={StyleSheet.absoluteFill} onPress={kapat} accessibilityRole="button" accessibilityLabel={ad}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: r.ortu(1), opacity: v.karartma }]} />
      </Pressable>
      <View style={styles.orta} pointerEvents="box-none">
        {t.isin ? (
          <Animated.View
            testID="lfa-drop-isin"
            pointerEvents="none"
            style={[styles.mutlak, styles.isin, { opacity: v.isin, transform: [{ scaleY: v.isinOlcek }] }]}
          >
            <Svg width={OLCU.isin.genislik} height={OLCU.isin.boy}>
              <Defs>
                <LinearGradient id="lfa-drop-isin" x1="0" y1="1" x2="0" y2="0">
                  <Stop offset="0" stopColor={aksan} stopOpacity={0} />
                  <Stop offset="0.5" stopColor={aksan} stopOpacity={1} />
                  <Stop offset="1" stopColor={aksan} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect width={OLCU.isin.genislik} height={OLCU.isin.boy} fill="url(#lfa-drop-isin)" />
            </Svg>
          </Animated.View>
        ) : null}
        {t.haleGucu > 0 ? (
          // iOS dolgu = aksan × güç × glowOpacity (tepe 1 + 0,3·i). Katman opaklığı 1'i aşamaz: degrade tepe değerle
          // çizilir, katman glowOpacity / tepe ile oynar — her anda aynı çarpım.
          <Animated.View
            testID="lfa-drop-hale"
            pointerEvents="none"
            style={[styles.mutlak, { opacity: v.hale.interpolate({ inputRange: [0, 1 + ZAMAN.reveal.haleCarpan], outputRange: [0, 1], extrapolate: 'clamp' }) }]}
          >
            <Svg width={OLCU.hale.cap} height={OLCU.hale.cap}>
              <Defs>
                <RadialGradient id="lfa-drop-hale" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={aksan} stopOpacity={Math.min(1, t.haleGucu * (1 + ZAMAN.reveal.haleCarpan))} />
                  <Stop offset="1" stopColor={aksan} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={OLCU.hale.cap / 2} cy={OLCU.hale.cap / 2} r={OLCU.hale.cap / 2} fill="url(#lfa-drop-hale)" />
            </Svg>
          </Animated.View>
        ) : null}
        {parcacikVar
          ? parcaciklar.map((p, i) => (
              <Animated.View
                key={i}
                testID="lfa-drop-parcacik"
                pointerEvents="none"
                style={[
                  styles.mutlak,
                  { width: p.boy, height: p.boy, borderRadius: p.boy / 2, backgroundColor: renkDizesi(hex(aksan), p.opaklik) },
                  {
                    opacity: v.parcacik.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
                    transform: [
                      { translateX: v.parcacik.interpolate({ inputRange: [0, 1], outputRange: [0, p.x] }) },
                      { translateY: v.parcacik.interpolate({ inputRange: [0, 1], outputRange: [0, p.y] }) },
                    ],
                  },
                ]}
              />
            ))
          : null}

        <Pressable testID="lfa-drop-kart" onPress={kapat} accessibilityRole="button" accessibilityLabel={ad} style={styles.kartKap}>
          <View
            style={[
              styles.kart,
              { backgroundColor: r.derinlik, boxShadow: [iosGolgesi(renkDizesi(hex(aksan), OLCU.kart.golge), OLCU.kart.golgeYaricap, OLCU.kart.golgeY)] },
            ]}
            onLayout={ev => setKartBoyu({ w: ev.nativeEvent.layout.width, h: ev.nativeEvent.layout.height })}
          >
            {/* Dış çizgi — aksan degrade 0,55 → 0,10, saat yönünde çizilir (iOS `trim`). */}
            {kartBoyu ? (
              <Svg pointerEvents="none" width={kartBoyu.w} height={kartBoyu.h} style={StyleSheet.absoluteFill}>
                <Defs>
                  <LinearGradient id="lfa-drop-cizgi" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={aksan} stopOpacity={OLCU.kart.cizgiUst} />
                    <Stop offset="1" stopColor={aksan} stopOpacity={OLCU.kart.cizgiAlt} />
                  </LinearGradient>
                </Defs>
                <AnimatedRect
                  testID="lfa-drop-cizgi"
                  x={OLCU.kart.cizgi / 2}
                  y={OLCU.kart.cizgi / 2}
                  width={kartBoyu.w - OLCU.kart.cizgi}
                  height={kartBoyu.h - OLCU.kart.cizgi}
                  rx={OLCU.kart.kose}
                  fill="none"
                  stroke="url(#lfa-drop-cizgi)"
                  strokeWidth={OLCU.kart.cizgi}
                  strokeDasharray={[cizgiCevre, cizgiCevre]}
                  strokeDashoffset={v.cizgi.interpolate({ inputRange: [0, 1], outputRange: [cizgiCevre, 0] })}
                />
              </Svg>
            ) : null}
            {/* Köşe taşları — tören mührü (Normal sade). */}
            {t.tasOpaklik > 0 ? (
              <Animated.View testID="lfa-drop-taslar" pointerEvents="none" style={[styles.taslar, { opacity: v.tas }]}>
                {[0, 1, 2, 3].map(i => (
                  <View key={i} style={[styles.tas, i % 2 === 0 ? styles.sol : styles.sag, i < 2 ? styles.ust : styles.alt]}>
                    <Elmas renk={aksan} boy={OLCU.tas.boy} />
                  </View>
                ))}
              </Animated.View>
            ) : null}

            {/* Üst saç teli — merkezden yayılan tarama. */}
            <Animated.View testID="lfa-drop-sacteli" style={[styles.sacTeli, { transform: [{ scaleX: v.sacTeli }] }]}>
              <Svg width={OLCU.sacTeli.enCok} height={OLCU.sacTeli.boy}>
                <Defs>
                  <LinearGradient id="lfa-drop-sacteli" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={aksan} stopOpacity={0} />
                    <Stop offset="0.5" stopColor={aksan} stopOpacity={1} />
                    <Stop offset="1" stopColor={aksan} stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect width={OLCU.sacTeli.enCok} height={OLCU.sacTeli.boy} fill="url(#lfa-drop-sacteli)" />
              </Svg>
            </Animated.View>

            {/* Kademe etiketi — önce nadirlik konuşur. */}
            <Animated.View style={[styles.etiketSatiri, { opacity: v.etiket }]}>
              <View style={[styles.nokta, { backgroundColor: aksan }]} />
              <Text testID="lfa-drop-kademe" style={[styles.etiket, { color: aksan }]}>{t.etiket}</Text>
            </Animated.View>

            {/* Eşya — nadirlikten sonra; karaltı + dikiş. */}
            <Animated.View testID="lfa-drop-ikon" style={{ opacity: v.ikon, transform: [{ scale: v.olcek }] }}>
              <TierCercevesi tier={kademe} boy={cerceveBoyu}>
                <View style={styles.ikonIc}>
                  {imageUrl ? (
                    <Animated.Image testID="lfa-drop-gorsel" source={{ uri: imageUrl }} resizeMode="contain" style={[styles.gorsel, { margin: OLCU.ikon.pay }]} />
                  ) : t.primal ? (
                    <Alev renk={aksan} boy={OLCU.ikon.primalGlif} />
                  ) : (
                    <Pirilti renk={aksan} boy={OLCU.ikon.glif} />
                  )}
                  <Animated.View testID="lfa-drop-karalti" pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: r.ortu(1 - ZAMAN.karalti.carpan), opacity: v.karalti }]} />
                </View>
              </TierCercevesi>
              <Animated.View
                testID="lfa-drop-dikis"
                pointerEvents="none"
                style={[styles.dikis, { opacity: v.dikis, transform: [{ scaleX: v.acilim.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + OLCU.dikis.acilim] }) }] }]}
              >
                <Svg width={OLCU.dikis.genislik} height="100%">
                  <Defs>
                    <LinearGradient id="lfa-drop-dikis" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={aksan} stopOpacity={0} />
                      <Stop offset="0.5" stopColor={aksan} stopOpacity={1} />
                      <Stop offset="1" stopColor={aksan} stopOpacity={0} />
                    </LinearGradient>
                  </Defs>
                  <Rect width={OLCU.dikis.genislik} height="100%" fill="url(#lfa-drop-dikis)" />
                </Svg>
              </Animated.View>
            </Animated.View>

            {/* Ad + set şeridi + köprü — reveal'den sonra (karaltıda isim spoiler olmasın). */}
            {metinVar ? (
              <Animated.View style={[styles.metinBlogu, { opacity: v.metin }]}>
                <Text testID="lfa-drop-ad" numberOfLines={2} style={[styles.ad, { color: r.metin }]}>{ad}</Text>
                {set ? (
                  <View testID="lfa-drop-set" pointerEvents="none" style={styles.set}>
                    {Array.from({ length: set.toplam }, (_, i) => (
                      <View
                        key={i}
                        testID={i < set.sahipOlunan ? 'lfa-drop-set-dolu' : 'lfa-drop-set-bos'}
                        style={[styles.setNokta, { backgroundColor: i < set.sahipOlunan ? set.aksan : renkDizesi(hex(r.metin), OLCU.set.bosOpaklik) }]}
                      />
                    ))}
                    <SkYazi testID="lfa-drop-set-sayi" rol="satir" renk={renkDizesi(hex(set.aksan), OLCU.set.sayiOpaklik)} style={styles.setSayi}>
                      {`${set.sahipOlunan}/${set.toplam}`}
                    </SkYazi>
                  </View>
                ) : null}
                {envanterKapisi ? (
                  <Pressable testID="lfa-drop-kopru" onPress={envantereGit} accessibilityRole="button" style={styles.kopru}>
                    <SkYazi rol="eylem" renk={r.solukIkincil}>{oyunT('drop.owned.bridge')}</SkYazi>
                    <Sevron renk={r.solukIkincil} boy={OLCU.kopru.chevron} />
                  </Pressable>
                ) : (
                  <SkYazi testID="lfa-drop-kopru-yazi" rol="eylem" renk={r.solukIkincil}>{oyunT('drop.owned.bridge')}</SkYazi>
                )}
              </Animated.View>
            ) : null}
          </View>
        </Pressable>
      </View>
    </View>
  );
};

const AnimatedRect = Animated.createAnimatedComponent(Rect);

// ── Toast (Basic) ───────────────────────────────────────────────────────────────────────────

const Toast: React.FC<EsyaDususuProps> = ({ ad, imageUrl, kapandi }) => {
  const r = useTema().renk;
  const { az, hareket } = useHareketKapisi();
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };
  const sonra = useZamanlayici();
  const gorunur = useRef(new Animated.Value(0)).current;
  const kapandiMi = useRef(false);
  const ac = (to: number, a: () => Animated.CompositeAnimation) => durust(gorunur, to, kapi.current, a)?.start();
  useEffect(() => {
    for (const h of acilisHaptigi('basic')) sonra(h.sn, () => fx.his(h.his));
    ac(1, () => Animated.spring(gorunur, { toValue: 1, ...yayDonustur(ZAMAN.toast.yay), useNativeDriver: true }));
    sonra(ZAMAN.toast.sureSn, () => {
      if (kapandiMi.current) return;
      kapandiMi.current = true;
      ac(0, () => Animated.timing(gorunur, { toValue: 0, duration: sn(HAREKET_IOS.sure.reveal), useNativeDriver: true }));
      sonra(ZAMAN.toast.cikisSn, kapandi);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** iOS `dismissNow` (toast'ta da aynı kapı). */
  const kapat = () => {
    if (kapandiMi.current) return;
    kapandiMi.current = true;
    fx.his('light');
    ac(0, () => Animated.timing(gorunur, { toValue: 0, duration: sn(HAREKET_IOS.sure.reveal), useNativeDriver: true }));
    sonra(ZAMAN.kapat.sonraSn, kapandi);
  };
  const T = OLCU.toast;
  return (
    <View testID="lfa-drop" style={[styles.kok, styles.toastKok]} pointerEvents="box-none">
      <Animated.View style={{ opacity: gorunur, transform: [{ translateY: gorunur.interpolate({ inputRange: [0, 1], outputRange: [-T.ust, 0] }) }] }}>
        <Pressable
          testID="lfa-drop-toast"
          onPress={kapat}
          accessibilityRole="button"
          style={[
            styles.toast,
            {
              backgroundColor: renkDizesi(hex(r.derinlik), T.zemin), borderColor: renkDizesi(hex(r.brandAmber), T.cizgi),
              boxShadow: [iosGolgesi(r.golge(T.golge), T.golgeYaricap, T.golgeY)],
            },
          ]}
        >
          {imageUrl ? (
            <Animated.Image source={{ uri: imageUrl }} style={{ width: T.ikon, height: T.ikon }} resizeMode="contain" />
          ) : (
            <Hediye renk={r.brandAmber} boy={T.glif} />
          )}
          <Text style={[styles.toastAd, { color: r.metin }]}>{ad}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.toastEk, { color: r.soluk }]}>
            {oyunT('celebrate.drop.earned')}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
};

// ── Glifler (iOS SF adlarının yerine aynı kutuda yol) ───────────────────────────────────────

/** iOS `FrameMogCornerGem`: eşkenar dörtgen + üst sağ parıltı (beyaz 0,35). */
const Elmas: React.FC<{ renk: string; boy: number }> = ({ renk, boy }) => {
  const h = boy / 2;
  return (
    <Svg width={boy} height={boy}>
      <Polygon points={`${h},0 ${boy},${h} ${h},${boy} 0,${h}`} fill={renk} />
      <Polygon points={`${h},0 ${boy},${h} ${h},${h}`} fill="white" fillOpacity={0.35} />
    </Svg>
  );
};
/** SF `sparkle` — dört uçlu yıldız. */
const Pirilti: React.FC<{ renk: string; boy: number }> = ({ renk, boy }) => (
  <Svg testID="lfa-drop-glif-sparkle" width={boy} height={boy} viewBox="0 0 24 24">
    <Path d="M12 2 C12.8 8.5 15.5 11.2 22 12 C15.5 12.8 12.8 15.5 12 22 C11.2 15.5 8.5 12.8 2 12 C8.5 11.2 11.2 8.5 12 2 Z" fill={renk} />
  </Svg>
);
/** SF `flame.fill`. */
const Alev: React.FC<{ renk: string; boy: number }> = ({ renk, boy }) => (
  <Svg testID="lfa-drop-glif-flame" width={boy} height={boy} viewBox="0 0 24 24">
    <Path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2.5 1.5 3.5 2 3.5-1-3 0-8 1-10z" fill={renk} />
  </Svg>
);
/** SF `gift`. */
const Hediye: React.FC<{ renk: string; boy: number }> = ({ renk, boy }) => (
  <Svg testID="lfa-drop-glif-gift" width={boy} height={boy} viewBox="0 0 24 24" fill="none" stroke={renk} strokeWidth={1.8}>
    <Rect x="3" y="8" width="18" height="4" />
    <Path d="M5 12v9h14v-9 M12 8v13 M12 8c-2-4-6-4-6-1.5S10 8 12 8z M12 8c2-4 6-4 6-1.5S14 8 12 8z" />
  </Svg>
);
/** SF `chevron.right` (7 pt bold). */
const Sevron: React.FC<{ renk: string; boy: number }> = ({ renk, boy }) => (
  <Svg testID="lfa-drop-sevron" width={boy} height={boy} viewBox="0 0 24 24" fill="none" stroke={renk} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M8 3l9 9-9 9" />
  </Svg>
);

const K = OLCU.kart;
const MONO = 'monospace';
const styles = StyleSheet.create({
  kok: StyleSheet.absoluteFillObject,
  orta: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  mutlak: { position: 'absolute' },
  isin: { width: OLCU.isin.genislik, height: OLCU.isin.boy, transformOrigin: 'bottom' },
  kartKap: { maxWidth: K.enCok },
  kart: { alignItems: 'center', gap: K.aralik, paddingVertical: K.dikeyPay, paddingHorizontal: K.yatayPay, borderRadius: K.kose },
  taslar: { ...StyleSheet.absoluteFillObject, margin: OLCU.tas.ic },
  tas: { position: 'absolute' },
  sol: { left: 0 },
  sag: { right: 0 },
  ust: { top: 0 },
  alt: { bottom: 0 },
  sacTeli: { width: OLCU.sacTeli.enCok, maxWidth: '100%', height: OLCU.sacTeli.boy },
  etiketSatiri: { flexDirection: 'row', alignItems: 'center', gap: OLCU.etiket.aralik },
  nokta: { width: OLCU.etiket.nokta, height: OLCU.etiket.nokta, borderRadius: OLCU.etiket.nokta / 2 },
  etiket: { fontSize: OLCU.etiket.punto, fontWeight: '900', letterSpacing: OLCU.etiket.harfAraligi },
  ikonIc: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  gorsel: { flex: 1, alignSelf: 'stretch' },
  dikis: { position: 'absolute', top: 0, bottom: 0, left: '50%', marginLeft: -OLCU.dikis.genislik / 2, width: OLCU.dikis.genislik },
  metinBlogu: { alignItems: 'center', gap: K.aralik },
  ad: { fontSize: OLCU.ad.punto, fontWeight: '700', textAlign: 'center', paddingHorizontal: OLCU.ad.yanPay },
  set: { flexDirection: 'row', alignItems: 'center', gap: OLCU.set.aralik },
  setNokta: { width: OLCU.set.nokta, height: OLCU.set.nokta, borderRadius: OLCU.set.nokta / 2 },
  setSayi: { paddingLeft: 2 },
  kopru: { flexDirection: 'row', alignItems: 'center', gap: OLCU.kopru.aralik },
  toastKok: { paddingTop: OLCU.toast.ust, alignItems: 'center' },
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: OLCU.toast.aralik, paddingHorizontal: OLCU.toast.yatayPay, paddingVertical: OLCU.toast.dikeyPay,
    borderRadius: 999, borderWidth: 0.5,
  },
  toastAd: { fontSize: OLCU.toast.ad, fontWeight: '600' },
  toastEk: { fontSize: OLCU.toast.etiket, fontWeight: '500', fontFamily: MONO },
});
