/**
 * 🏯 THE DŌJŌ (A-21) — iOS `DojoHomeView` (+ `WornStateRail`, `IdentityLadderRail`,
 * `IdentityTitleNameplate`, `RitualSigil`). SKYol `dojoHome` (Dōjō › PRACTICE).
 *
 * Kimlik bir liste satırı değil, GİDİLEN BİR ODA. B0 FAKİRLEŞMEZ: kuşanmamış
 * hâl NORM'dur (doğrulanmış hesapların %92'si); oda nötrken de dolu — üç hattın
 * üçü de kendi ilerlemesiyle görünür.
 *
 * Kaynaklar: eşyalar (`/users/:id/items`, sahiplik) · TRUE MIND (`/tme/home`,
 * zincir mührü — yoksa ya da kapıysa mühür DOĞMAZ) · cihazdaki kuşanma seçimi.
 */
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Line, Polygon } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { skT } from '../../kabuk/dil';
import { salonT } from './dil';
import { useSalonEsyalari, useTmeEvi } from './durum';
import { useSecimler } from './secimler';
import {
  BASAMAKLAR,
  BASAMAK_BASLIGI,
  BASAMAK_ETKISI,
  HAT_DOKTRINI,
  HAT_DUNYASI,
  HAT_DUNYA_CUMLESI,
  HAT_KODLARI,
  HAT_RENGI,
  HAT_UNVANI,
  KIMLIK_HATLARI,
  MERDIVEN_MANTRASI,
  RUTBE,
  RUTBE_ANAHTARI,
  ACIK_ESIK,
  USTA_ESIK,
  basamakAcik,
  basamakEsigi,
  hatTamamMi,
  sahiplenilen,
  tumHatDurumlari,
  type HatDurumu,
  type KimlikBasamagi,
  type KimlikHatti,
} from './kimlik';
import type { SalonEsyasi } from './tipler';
import { SalonEkrani, SalonYazi, alfa, yazi } from './bilesenler/temel';
import { EsyaIkonu } from './bilesenler/EsyaIkonu';
import { AksanIsigi } from './DojoKapisiEkrani';

/** iOS `ritual.envelopeDay` — mühür töreni GÜNDE BİR. */
export const TOREN_GUNU_ANAHTARI = 'ritual.envelopeDay';
const YUVA = 28;

/** K32 · RITUAL — her tamamlanan gün bir çentik, her 7. gün uzun ve parlak. */
export const RituelMuhru: React.FC<{ zincir: number; vurgu: string; boy: number }> = ({ zincir, vurgu, boy }) => {
  const t = useTema();
  const goster = useSharedValue(1);
  useEffect(() => {
    let iptal = false;
    const bugun = String(Math.floor(new Date(new Date().toDateString()).getTime() / 1000));
    AsyncStorage.getItem(TOREN_GUNU_ANAHTARI)
      .then(g => {
        if (iptal || g === bugun) return;
        AsyncStorage.setItem(TOREN_GUNU_ANAHTARI, bugun).catch(() => {});
        // Günün İLK girişi: mühür törenle açılır (giriş başına tek tören).
        goster.value = 0;
        goster.value = withTiming(1, { duration: t.hareket.ceremony });
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, [goster, t.hareket.ceremony]);
  const yanikStil = useAnimatedStyle(() => ({ opacity: goster.value }));
  const sayiStil = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (goster.value - 0.55) / 0.45)) }));

  const c = boy / 2;
  const R = boy * 0.42;
  const dolu = Math.min(zincir, YUVA);
  const cerceve = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4 - Math.PI / 8;
    return `${c + Math.cos(a) * R},${c + Math.sin(a) * R}`;
  }).join(' ');
  const centik = (k: number, yanik: boolean) => {
    const a = (k / YUVA) * 2 * Math.PI - Math.PI / 2;
    const hafta = (k + 1) % 7 === 0;
    const ic = R * (hafta ? 1.1 : 1.14);
    const dis = R * (hafta ? 1.3 : 1.24);
    return (
      <Line
        key={k}
        x1={c + Math.cos(a) * ic}
        y1={c + Math.sin(a) * ic}
        x2={c + Math.cos(a) * dis}
        y2={c + Math.sin(a) * dis}
        stroke={vurgu}
        strokeOpacity={yanik ? (hafta ? 0.95 : 0.75) : 0.14}
        strokeWidth={hafta ? 2.2 : 1.2}
      />
    );
  };
  return (
    <View testID="salon-dojo-muhur" style={{ width: boy, height: boy }} pointerEvents="none" accessibilityElementsHidden>
      <Svg width={boy} height={boy} style={StyleSheet.absoluteFill}>
        <Polygon points={cerceve} stroke={vurgu} strokeOpacity={0.55} strokeWidth={1.3} fill="none" />
        {Array.from({ length: YUVA }, (_, k) => centik(k, false))}
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, yanikStil]}>
        <Svg width={boy} height={boy}>{Array.from({ length: dolu }, (_, k) => centik(k, true))}</Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.ortala, sayiStil]}>
        <Text style={[yazi('mono', 22, 900), { color: alfa(vurgu, 0.92) }]}>{zincir}</Text>
      </Animated.View>
    </View>
  );
};

/** iOS `IdentityTitleNameplate` — kuşanılmamışsa HİÇ çizilmez; 5/5'te brandGold. */
const UnvanLevhasi: React.FC<{ hat: KimlikHatti | null; kazanildi: boolean; punto: number }> = ({ hat, kazanildi, punto }) => {
  const r = useTema().renk;
  if (!hat) return null;
  const renk = kazanildi ? r.brandGold : HAT_RENGI[hat];
  return (
    <View testID="salon-dojo-unvan" style={styles.satirOrta4}>
      <View style={[styles.cizgiKisa, { backgroundColor: renk }]} />
      <Text style={[yazi('mono', punto, 900, 3), styles.golgeli, { color: renk, textShadowColor: alfa(renk, 0.5) }]}>{HAT_UNVANI[hat]}</Text>
      <View style={[styles.cizgiUzun, { backgroundColor: alfa(renk, 0.35) }]} />
    </View>
  );
};

/** iOS `IdentityLadderRail` — üç basamak, şartıyla birlikte. */
const MerdivenRayi: React.FC<{ hat: KimlikHatti; sahip: number }> = ({ hat, sahip }) => {
  const t = useTema();
  const r = t.renk;
  const toplam = HAT_KODLARI[hat].length;
  const rozet = (b: KimlikBasamagi, acik: boolean) =>
    !acik ? alfa(r.solukIkincil, 0.35) : b === 'ad' ? r.brandGold : HAT_RENGI[hat];
  const sart = (b: KimlikBasamagi) => {
    const esik = basamakEsigi(b, toplam);
    const kalan = Math.max(0, esik - sahip);
    return kalan === 1
      ? salonT('identity.ladder.remain.one', esik, toplam)
      : salonT('identity.ladder.remain.many', esik, toplam, kalan);
  };
  return (
    <View testID={`salon-merdiven-${hat}`} style={styles.merdiven}>
      <SalonYazi rol="bolum" renk={r.solukIkincil}>{salonT('identity.ladder.header')}</SalonYazi>
      {BASAMAKLAR.map(b => {
        const acik = basamakAcik(b, sahip, toplam);
        const renk = rozet(b, acik);
        return (
          <View key={b} testID={`salon-basamak-${hat}-${b}-${acik ? 'acik' : 'kapali'}`} style={styles.basamak}>
            <View style={acik ? [styles.nokta, { backgroundColor: renk }] : [styles.nokta, styles.noktaBos, { borderColor: renk }]} />
            <View style={styles.esnek}>
              <SalonYazi rol="bolum" renk={renk}>{salonT(BASAMAK_BASLIGI[b])}</SalonYazi>
              {acik ? (
                <Text style={[yazi('inter', 10, 400), { color: alfa(r.metin, 0.7) }]}>{salonT(BASAMAK_ETKISI[b])}</Text>
              ) : (
                <Text style={[yazi('mono', 9, 700), { color: r.solukIkincil }]}>{sart(b)}</Text>
              )}
            </View>
          </View>
        );
      })}
      <Text style={[yazi('inter', 10, 400), { color: r.solukIkincil }]}>{salonT('identity.ladder.channel')}</Text>
      {sahip === 0 ? <Text style={[yazi('inter', 10, 400), { color: r.soluk }]}>{salonT('identity.ladder.empty')}</Text> : null}
      <Text style={[yazi('mono', 9, 700), { color: alfa(HAT_RENGI[hat], 0.55) }]}>{MERDIVEN_MANTRASI}</Text>
    </View>
  );
};

/** iOS `WornStateRail` — "bu hâli KUŞANIYORUM" fiili. Biri SEÇER, öteki (hatlar şeridi) SAYAR. */
const KusanmaRayi: React.FC<{ esyalar: readonly SalonEsyasi[] }> = ({ esyalar }) => {
  const r = useTema().renk;
  const secim = useSecimler(s => s.secim);
  const yururluk = useSecimler(s => s.yururluk);
  const durumlar = tumHatDurumlari(esyalar);
  const acikVar = durumlar.some(d => d.acikMi);
  const kanal = <SalonYazi rol="satir" renk={alfa(r.solukIkincil, 0.9)}>{salonT('dojo.worn.channel')}</SalonYazi>;

  const kart = (d: HatDurumu) => {
    const hat = d.hat;
    const kusanili = yururluk === hat;
    const secili = secim === hat;
    const kanit = d.rutbe >= RUTBE.kanitli;
    const halka = !d.acikMi
      ? alfa(r.solukIkincil, 0.18)
      : kanit
        ? alfa(r.brandGold, secili ? 0.85 : 0.45)
        : alfa(HAT_RENGI[hat], secili ? 0.8 : 0.32);
    return (
      <Pressable
        key={hat}
        testID={`salon-kusan-${hat}`}
        accessibilityRole="button"
        accessibilityLabel={HAT_DUNYASI[hat]}
        accessibilityState={{ disabled: !d.acikMi, selected: secili }}
        accessibilityHint={salonT(d.acikMi ? 'dojo.worn.a11y.hint' : 'dojo.worn.a11y.hint.locked')}
        disabled={!d.acikMi}
        onPress={() => {
          if (!d.acikMi) return;
          his('light');
          useSecimler.getState().hatSec(secili ? null : hat, esyalar);
        }}
        style={[styles.kusanKarti, secili ? styles.kalinKenar : styles.inceKenar, { backgroundColor: alfa(r.girdi, secili ? 0.55 : 0.28), borderColor: halka }]}
      >
        <SalonYazi rol="bolum" renk={d.acikMi ? HAT_RENGI[hat] : r.solukIkincil} tekSatir>{HAT_DUNYASI[hat]}</SalonYazi>
        <Text style={[yazi('inter', 9, 400), { color: alfa(r.metin, d.acikMi ? 0.66 : 0.38) }]} numberOfLines={2}>
          {salonT(HAT_DUNYA_CUMLESI[hat])}
        </Text>
        <View style={styles.esnek} />
        <View style={styles.satirOrta4}>
          {!d.acikMi ? (
            <Text style={[yazi('mono', 8, 700), { color: r.solukIkincil }]}>{salonT('dojo.worn.locked', d.sahiplenilen, d.toplam, ACIK_ESIK)}</Text>
          ) : (
            <>
              <View
                style={[
                  styles.rutbe,
                  { backgroundColor: kanit ? alfa(r.brandGold, d.rutbe === RUTBE.usta ? 1 : 0.55) : alfa(r.solukIkincil, 0.14) },
                ]}
              >
                <SalonYazi rol="satir" renk={kanit ? r.inkOnGold : r.solukIkincil}>{salonT(RUTBE_ANAHTARI[d.rutbe])}</SalonYazi>
              </View>
              {kusanili ? <SalonYazi rol="satir" renk={alfa(r.metin, 0.85)}>{salonT('dojo.worn.chip.worn')}</SalonYazi> : null}
            </>
          )}
        </View>
        {d.acikMi && d.rutbe !== RUTBE.usta ? (
          <Text style={[yazi('mono', 8, 700), { color: alfa(r.solukIkincil, 0.85) }]} numberOfLines={2}>
            {salonT('dojo.worn.master.progress', Math.min(d.zincir, USTA_ESIK), USTA_ESIK)}
          </Text>
        ) : null}
      </Pressable>
    );
  };

  return (
    <View testID="salon-kusanma" style={styles.kusanma}>
      <SalonYazi rol="satir" renk={r.solukIkincil}>{salonT('dojo.worn.eyebrow')}</SalonYazi>
      <Text style={[yazi('inter', 11, 400), { color: alfa(r.metin, 0.72) }]}>{salonT('dojo.worn.law')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kusanSirasi}>
        {durumlar.map(kart)}
      </ScrollView>
      {acikVar ? (
        <>
          {kanal}
          {secim ? (
            <Pressable
              testID="salon-kusan-birak"
              accessibilityRole="button"
              accessibilityLabel={salonT('dojo.worn.release')}
              onPress={() => {
                his('light');
                useSecimler.getState().hatSec(null, esyalar);
              }}
              style={styles.birak}
            >
              <SalonYazi rol="satir" renk={alfa(r.metin, 0.8)}>{salonT('dojo.worn.release')}</SalonYazi>
              <Text style={[yazi('inter', 9, 400), { color: r.solukIkincil }]}>{salonT('dojo.worn.release.note')}</Text>
            </Pressable>
          ) : null}
        </>
      ) : (
        <View style={styles.bosKusanma}>
          <Text style={[yazi('inter', 11, 400), { color: alfa(r.metin, 0.7) }]}>{salonT('dojo.worn.empty')}</Text>
          {kanal}
        </View>
      )}
    </View>
  );
};

const LIFT = [8, 2, -6, 2, 8];

export const DojoEviEkrani: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const esyaSorgusu = useSalonEsyalari();
  const esyalar = esyaSorgusu.data;
  const tme = useTmeEvi().data;
  const kusanilan = useSecimler(s => s.yururluk);
  useEffect(() => {
    if (!useSecimler.getState().yuklendi) useSecimler.getState().yukle();
  }, []);
  useEffect(() => {
    if (esyalar) useSecimler.getState().kalibiTazele(esyalar);
  }, [esyalar]);

  const liste = esyalar ?? [];
  const setTam = kusanilan ? hatTamamMi(kusanilan, liste) : false;
  const vurgu = kusanilan ? HAT_RENGI[kusanilan] : r.brandCyan;
  const envantere = () => {
    his('light');
    yolYurut('inventory', navigation);
  };
  const sahipMap = new Map(liste.filter(e => e.quantity > 0 && e.itemCode).map(e => [e.itemCode as string, e]));

  return (
    <SalonEkrani baslik={salonT('dojo.home.title')} testID="salon-dojo" arkaPlan={<AksanIsigi vurgu={vurgu} oran={kusanilan ? (setTam ? 0.09 : 0.07) : 0.04} />}>
      <View style={styles.baslik}>
        <SalonYazi rol="satir" renk={r.solukIkincil}>{salonT('dojo.home.eyebrow')}</SalonYazi>
        <UnvanLevhasi hat={kusanilan} kazanildi={setTam} punto={15} />
      </View>

      {tme?.available && (tme.state?.streakDays ?? 0) > 0 ? (
        <View style={styles.ortala}>
          <RituelMuhru zincir={tme.state!.streakDays} vurgu={vurgu} boy={96} />
        </View>
      ) : null}

      {esyaSorgusu.isError && !esyalar ? (
        <SalonYazi testID="salon-dojo-offline" rol="satirMetni" renk={r.soluk}>
          {skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED')}
        </SalonYazi>
      ) : null}

      {kusanilan ? (
        <View testID="salon-dojo-kusanmis" style={styles.oda}>
          <Text style={[yazi('inter', 13, 400), styles.metinOrta, { color: alfa(r.metin, 0.82) }]}>{HAT_DOKTRINI[kusanilan]}</Text>
          <View style={styles.yay}>
            {HAT_KODLARI[kusanilan].map((kod, i) => {
              const e = sahipMap.get(kod);
              return (
                <View key={kod} style={{ transform: [{ translateY: LIFT[i] }] }}>
                  <EsyaIkonu testID={`salon-dojo-parca-${kod}-${e ? 'sahip' : 'eksik'}`} imageUrl={e?.imageUrl} boy={i === 2 ? 54 : 42} soluk={!e} />
                </View>
              );
            })}
          </View>
          <View style={styles.satirOrta8}>
            <Text style={[yazi('mono', 12, 900), { color: setTam ? r.brandGold : vurgu }]}>
              {`${sahiplenilen(kusanilan, liste)} / ${HAT_KODLARI[kusanilan].length}`}
            </Text>
            <SalonYazi rol="bolum" renk={r.solukIkincil}>{HAT_UNVANI[kusanilan]}</SalonYazi>
          </View>
          <Pressable testID="salon-dojo-envanter" accessibilityRole="button" onPress={envantere} style={styles.kopru}>
            <SalonYazi rol="satir" renk={setTam ? r.brandGold : vurgu}>
              {salonT(setTam ? 'dojo.home.bridge.complete' : 'dojo.home.bridge.partial')}
            </SalonYazi>
            <Text style={[yazi('mono', 8, 900), { color: setTam ? r.brandGold : vurgu }]}>›</Text>
          </Pressable>
        </View>
      ) : (
        <View testID="salon-dojo-notr" style={styles.oda}>
          <Text style={[yazi('inter', 13, 400), styles.metinOrta, { color: alfa(r.metin, 0.78) }]}>{salonT('dojo.home.unsworn.body')}</Text>
          <Pressable testID="salon-dojo-envanter" accessibilityRole="button" onPress={envantere} style={styles.ctaHedef}>
            <View style={[styles.cta, { backgroundColor: r.brandCyan }]}>
              <SalonYazi rol="eylem" renk={r.vurguUstu}>{salonT('dojo.home.unsworn.cta')}</SalonYazi>
            </View>
          </Pressable>
        </View>
      )}

      <KusanmaRayi esyalar={liste} />

      <View style={styles.hatlar}>
        <SalonYazi rol="satir" renk={r.solukIkincil} style={styles.ortalaMetin}>{salonT('dojo.home.lines')}</SalonYazi>
        {KIMLIK_HATLARI.map(hat => {
          const n = sahiplenilen(hat, liste);
          const toplam = HAT_KODLARI[hat].length;
          // B0 düşüşü açık: kuşanılmamışken hiçbir hat aktif değildir.
          const aktif = kusanilan === hat;
          const cevap = basamakAcik('cevap', n, toplam);
          const durus = basamakAcik('durus', n, toplam);
          return (
            <View key={hat} testID={`salon-hat-${hat}`} style={[styles.hat, { backgroundColor: alfa(r.girdi, aktif ? 0.5 : 0.28) }]}>
              <View style={styles.satirOrta8}>
                <View style={[styles.cubuk, { backgroundColor: aktif ? HAT_RENGI[hat] : alfa(r.solukIkincil, 0.25) }]} />
                <Text style={[yazi('mono', 11, aktif ? 900 : 400, 1.5), styles.esnek, { color: aktif || cevap ? HAT_RENGI[hat] : r.solukIkincil }]}>
                  {HAT_UNVANI[hat]}
                </Text>
                <Text style={[yazi('mono', 11, 700), { color: n === toplam ? r.brandGold : r.solukIkincil }]}>{`${n}/${toplam}`}</Text>
              </View>
              {durus ? (
                <Text testID={`salon-hat-${hat}-doktrin`} style={[yazi('mono', 10, 700), { color: alfa(HAT_RENGI[hat], 0.75) }]}>
                  {HAT_DOKTRINI[hat]}
                </Text>
              ) : null}
              <MerdivenRayi hat={hat} sahip={n} />
            </View>
          );
        })}
      </View>
    </SalonEkrani>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1 },
  ortala: { alignItems: 'center', justifyContent: 'center' },
  ortalaMetin: { textAlign: 'center' },
  baslik: { alignItems: 'center', gap: 6, paddingTop: 16 },
  satirOrta4: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  satirOrta8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  oda: { alignItems: 'center', gap: 16 },
  metinOrta: { textAlign: 'center', paddingHorizontal: 12 },
  yay: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kopru: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  ctaHedef: { minHeight: 44, justifyContent: 'center' },
  cta: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  kusanma: { gap: 8 },
  kusanSirasi: { gap: 8, paddingHorizontal: 2 },
  kusanKarti: { width: 168, minHeight: 76, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, gap: 6 },
  rutbe: { borderRadius: 999, paddingHorizontal: 4, paddingVertical: 2 },
  birak: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  bosKusanma: { gap: 4 },
  hatlar: { gap: 8 },
  hat: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  merdiven: { gap: 6 },
  basamak: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  nokta: { width: 7, height: 7, borderRadius: 3.5, marginTop: 2 },
  noktaBos: { borderWidth: 1, backgroundColor: 'transparent' },
  cizgiKisa: { width: 10, height: 1 },
  cizgiUzun: { width: 14, height: 1 },
  golgeli: { textShadowRadius: 6 },
  kalinKenar: { borderWidth: 1.4 },
  inceKenar: { borderWidth: 1 },
  cubuk: { width: 2, height: 22 },
});
