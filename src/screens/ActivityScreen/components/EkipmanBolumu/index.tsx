/**
 * Activity EQUIPMENT bölümü — iOS fac13623 `ActivitySectionLabel("activity.section.equipment")`
 * + `NewComponents/Activity/LFAEquipmentSection` + `LFABadgeSection` aynası (Blok 147; Blok 144
 * (3) eksiltme açığı). TRUE MIND kartının altında, `PnlStats`tan önce (iOS sırası).
 *
 *   · etiket: cyan tik + EQUIPMENT + sönen çizgi; tek-atış giriş (iOS `RDLMotion.arrive` +0,1 sn)
 *   · üç yuva: LFA → LFA Equipment · TERMINAL SEALED (disabled) · PRO (iOS `CryptoEquipmentView`;
 *     RN'de ekranı yok → okunur, dokunulmaz — DURUM dürüst fark). Alt satır: tam set `P.n` /
 *     COMPLETE (çerçeve kademesi renginde) · `n/3` · sıfırda `toTarget(3)` (ZERO LAW)
 *   · rozet: okunmadı + yükleniyor → gösterge · okunmadı → hiçbir şey · 0 kuşanılı → soğuk katlı
 *     satır (→ LFA Equipment) · değilse SET BONUS kartı (n/3 · çubuk · set çipleri · aktif rozet
 *     ya da kilit + kural).
 *
 * Veri YALNIZ `GET /v3/badges` (`useRozetYuvalari`) + `GET /lfa/badge` (`useBadgeStatus`) +
 * pasif adı için oyuncunun LFA eşyaları (`useLFAGameItems`, iOS `pasifEsyaAdi`). Hesap
 * `sk/ekranlar/aktivite/ekipman.ts`. Yuvalar statik (iOS repeatForever kaldırılmış); tam set
 * altın parıltısı iOS `EffectsSettings.glowOn` kapılı — RN'de yok → çizilmez (Blok 144 kuralı).
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { SkYazi } from '../../../../sk/kabuk/SkYazi';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import type { SkYol } from '../../../../sk/kabuk/sozlesme';
import { t } from '../../../../sk/ekranlar/ilerleme/dil';
import { IlerlemeIkon, ikonVarMi } from '../../../../sk/ekranlar/ilerleme/ikon';
import { inter, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { SezonIkon, saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import {
  CERCEVE_KIMLIK,
  SET_BOYU,
  YUVALAR,
  cerceveKademesi,
  durumSatiri,
  pasifEsyaAdi,
  pasifSatirlari,
  setEsyaAdi,
  yuvaAltSatiri,
  type YuvaTanimi,
} from '../../../../sk/ekranlar/aktivite/ekipman';
import { useBadgeStatus, useLFAGameItems, useRozetYuvalari } from '../../../../hook/LFA/lfa.hook';
import { rozetHaliMetni, rozetHaliOku, type RozetHali } from '../../../../hook/LFA/rozetHali';
import { useAuthStore } from '../../../../store/authStore';
import { pasifAdi } from '../../../../sk/lfa/rozetPasif';
import type { BadgeSlotResponse, BadgeStatusResponse } from '../../../../services/lfa/lfa.types';
import { horizontalScale, moderateScale, verticalScale } from '../../../../utils/metrics';

type Renk = ReturnType<typeof useRenk>;

const Ikon: React.FC<{ ad: string; boy: number; renk: string }> = p =>
  ikonVarMi(p.ad) ? <IlerlemeIkon {...p} /> : <SezonIkon {...p} />;

let degradeSayaci = 0;
/** Degrade zemin + (isteğe bağlı) degrade kenar; yön iOS `startPoint → endPoint`. */
const Degrade: React.FC<{
  dolgu: [string, string];
  kenar?: [string, string];
  kose: number;
  yon: { x1: string; y1: string; x2: string; y2: string };
}> = ({ dolgu, kenar, kose, yon }) => {
  const id = useMemo(() => `ek${++degradeSayaci}`, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.kirp, { borderRadius: kose }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={`${id}d`} {...yon}>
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

/** iOS `ActivitySectionLabel` — tek-atış giriş (opaklık + x −6 → 0, +0,1 sn); "Hareketi azalt"ta anında. */
const BolumEtiketi: React.FC<{ baslik: string; r: Renk }> = ({ baslik, r }) => {
  const giris = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let canli = true;
    let anim: Animated.CompositeAnimation | undefined;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .catch(() => false)
      .then(azalt => {
        if (!canli) return;
        if (azalt) {
          giris.setValue(1);
          return;
        }
        anim = Animated.timing(giris, { toValue: 1, duration: 450, delay: 100, useNativeDriver: true });
        anim.start();
      });
    return () => {
      canli = false;
      anim?.stop();
    };
  }, [giris]);
  const aksan = r('vurgu', K.cyan);
  return (
    <Animated.View
      testID="ekipman-etiket"
      style={[
        s.etiket,
        { opacity: giris, transform: [{ translateX: giris.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }] },
      ]}
    >
      <View style={[s.tik, { backgroundColor: saydam(aksan, 0.75) }]} />
      <SkYazi rol="bolum" renk={saydam(r('metin', K.white), 0.85)} accessibilityRole="header">
        {baslik}
      </SkYazi>
      <View style={s.cizgiKap}>
        <Degrade kose={0} dolgu={[saydam(aksan, 0.18), saydam(aksan, 0)]} yon={{ x1: '0', y1: '0', x2: '1', y2: '0' }} />
      </View>
    </Animated.View>
  );
};

/** iOS `premiumSlotCard` — halkalar 48/42 + ikon plakası 36 + ad + alt satır. */
const YuvaKarti: React.FC<{
  yuva: YuvaTanimi;
  veri: BadgeSlotResponse | undefined;
  /** Blok 375: sunucu cevap vermedi → sayı BİLİNMİYOR, sıfır-üçte yazılmaz (iOS `sayiBilinmiyor`). */
  bilinmiyor: boolean;
  r: Renk;
  dokun: (yol: SkYol) => void;
}> = ({ yuva, veri, bilinmiyor, r, dokun }) => {
  const aksan = r('vurgu', K.cyan);
  const alt = !veri && bilinmiyor ? { metin: '—', tam: false as const } : yuvaAltSatiri(veri);
  const kademe = alt.tam ? cerceveKademesi(alt.kademe) : null;
  const cerceve =
    kademe === 'vurgu' ? aksan : kademe === 'menekse' ? r('menekse', K.purpleEnd) : kademe ? r('kimlik', CERCEVE_KIMLIK[kademe]) : aksan;
  const yol = yuva.yol;
  const ses = [yuva.ad, yuva.muhurlu ? t('SEALED') : null, alt.metin].filter(Boolean).join(', ');
  return (
    <Pressable
      testID={`ekipman-yuva-${yuva.no}`}
      accessibilityRole="button"
      accessibilityLabel={ses}
      accessibilityState={{ disabled: !yol }}
      disabled={!yol}
      onPress={yol ? () => dokun(yol) : undefined}
      style={({ pressed }) => [
        s.yuva,
        { shadowColor: aksan, opacity: yuva.muhurlu ? 0.55 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
      ]}
    >
      <Degrade
        kose={moderateScale(12)}
        dolgu={[r('derinlik', K.black, 0.45), r('zemin', K.black, 0.45)]}
        kenar={[saydam(aksan, 0.4), saydam(aksan, 0.15)]}
        yon={{ x1: '0', y1: '1', x2: '1', y2: '0' }}
      />
      <View style={s.ikonBlok}>
        <View style={[s.halkaDis, { borderColor: saydam(aksan, 0.35) }]} />
        <View style={[s.halkaIc, { borderColor: saydam(aksan, 0.35) }]} />
        <View style={[s.plaka, { borderColor: saydam(aksan, 0.5), backgroundColor: saydam(aksan, 0.15) }]} />
        <Ikon ad={yuva.ikon} boy={moderateScale(16)} renk={aksan} />
        {yuva.muhurlu ? (
          <View style={[s.muhur, { backgroundColor: saydam(aksan, 0.85) }]}>
            <Text style={[inter(7, 'black'), s.iz05, { color: r('zemin', K.black) }]} numberOfLines={1}>
              {t('SEALED')}
            </Text>
          </View>
        ) : null}
      </View>
      <SkYazi rol="bolum" renk={r('metin', K.white)} tekSatir>
        {yuva.ad}
      </SkYazi>
      <Text
        style={[inter(alt.tam && alt.paragon ? 9 : alt.tam ? 8 : 9, 'bold'), { color: alt.tam ? cerceve : saydam(aksan, 0.7) }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {alt.metin}
      </Text>
    </Pressable>
  );
};

/** iOS `progressBar` — n/3; tam sette altın degrade, değilse cyan. */
const Cubuk: React.FC<{ n: number; r: Renk }> = ({ n, r }) => {
  const tam = n >= SET_BOYU;
  const altin = r('kimlik', CERCEVE_KIMLIK.altin);
  const aksan = r('vurgu', K.cyan);
  return (
    <View style={[s.cubuk, { backgroundColor: saydam(r('metin', K.white), 0.08) }]}>
      <View style={[s.cubukDolgu, { width: `${(Math.min(Math.max(n, 0), SET_BOYU) / SET_BOYU) * 100}%` }]}>
        <Degrade
          kose={moderateScale(4)}
          dolgu={tam ? [altin, r('kimlik', CERCEVE_KIMLIK.altinSicak)] : [aksan, saydam(aksan, 0.7)]}
          yon={{ x1: '0', y1: '0', x2: '1', y2: '0' }}
        />
      </View>
    </View>
  );
};

/** iOS `LFABadgeSection` (rozet kartı / soğuk katlı satır). */
const RozetBolumu: React.FC<{
  rozet: BadgeStatusResponse;
  yuvalar: BadgeSlotResponse[] | undefined;
  lfaEsyalari: Array<{ itemCode: string; name: string }> | undefined;
  r: Renk;
  dokun: (yol: SkYol) => void;
}> = ({ rozet, yuvalar, lfaEsyalari, r, dokun }) => {
  const aksan = r('vurgu', K.cyan);
  const metin = r('metin', K.white);
  const soluk = r('soluk', K.white40);
  const solukIkincil = r('solukIkincil', K.white40);
  const altin = r('kimlik', CERCEVE_KIMLIK.altin);
  const sayi = rozet.equippedCount ?? rozet.setItems.filter(i => i.equipped).length;

  if (sayi === 0) {
    // Soğuk katlı satır — chevron'un sözü tutulur: equip ekranı.
    return (
      <Pressable
        testID="ekipman-soguk"
        accessibilityRole="button"
        accessibilityLabel={`${t('activity.badge.setBonus')}, ${t('activity.badge.equip3')}`}
        onPress={() => {
          fx.his('light');
          fx.eylem('select');
          dokun('lfaEquipment');
        }}
        style={({ pressed }) => [
          s.soguk,
          { backgroundColor: r('derinlik', K.black, 0.4), borderColor: saydam(aksan, 0.18), transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        <View style={s.kareler}>
          {[0, 1, 2].map(i => (
            <View key={i} style={[s.kesikKare, { borderColor: saydam(aksan, 0.4) }]} />
          ))}
        </View>
        <View style={s.esnek}>
          <SkYazi rol="satir" renk={saydam(aksan, 0.85)}>
            {t('activity.badge.setBonus')}
          </SkYazi>
          <Text style={[inter(9, 'medium'), { color: solukIkincil }]}>{t('activity.badge.equip3')}</Text>
        </View>
        <Ikon ad="chevron.right" boy={moderateScale(10)} renk={saydam(aksan, 0.5)} />
      </Pressable>
    );
  }

  const aktif = rozet.setComplete ? rozet.activeBadge : null;
  const yuvaEsyalari = yuvalar?.flatMap(y => y.equippedItems ?? []);
  return (
    <View testID="ekipman-rozet" style={s.rozetKart}>
      <Degrade
        kose={moderateScale(12)}
        dolgu={[r('zemin', K.black, 0.45), r('derinlik', K.black, 0.45)]}
        kenar={[saydam(aksan, 0.2), saydam(aksan, 0.2)]}
        yon={{ x1: '0', y1: '0', x2: '0', y2: '1' }}
      />
      {rozet.setComplete ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.altinKenar, { borderColor: saydam(altin, 0.4) }]} /> : null}
      <View style={s.satirArasi}>
        <SkYazi rol="satir" renk={saydam(aksan, 0.85)}>
          {t('activity.badge.setBonus')}
        </SkYazi>
        <Text style={[mono(11, '900'), { color: rozet.setComplete ? altin : saydam(metin, 0.5) }]}>{`${sayi}/${SET_BOYU}`}</Text>
      </View>
      <Cubuk n={sayi} r={r} />
      <View style={s.cipler}>
        {rozet.setItems.map(i => (
          <View key={i.itemCode} style={s.cip}>
            {i.equipped ? (
              <Ikon ad="checkmark.circle.fill" boy={moderateScale(12)} renk={aksan} />
            ) : (
              <View style={[s.kesikKucuk, { borderColor: saydam(aksan, 0.35) }]} />
            )}
            <Text style={[inter(10, 'semibold'), { color: i.equipped ? metin : saydam(metin, 0.4) }]}>{setEsyaAdi(i.itemCode, [yuvaEsyalari, lfaEsyalari])}</Text>
          </View>
        ))}
      </View>
      {aktif ? (
        <View style={s.aktif}>
          <View style={s.aktifUst}>
            <Ikon ad="rosette" boy={moderateScale(16)} renk={altin} />
            <View style={s.esnekAralik}>
              <Text style={[inter(14, 'bold'), { color: altin }]}>
                {aktif.itemCode ? pasifAdi(aktif) ?? pasifEsyaAdi(aktif.itemCode, [lfaEsyalari, yuvaEsyalari]) : aktif.displayName}
              </Text>
              {aktif.passiveState ? (
                <SkYazi rol="rozet" renk={aktif.passiveState === 'DORMANT' ? soluk : aksan}>
                  {durumSatiri(aktif)}
                </SkYazi>
              ) : null}
              {aktif.passiveState === 'DORMANT' ? (
                <SkYazi rol="bilgi" renk={soluk}>
                  {t('lfa.passive.asleep.line')}
                </SkYazi>
              ) : null}
              {aktif.description ? <Text style={[inter(10, 'medium'), { color: saydam(metin, 0.5) }]}>{aktif.description}</Text> : null}
            </View>
          </View>
          {pasifSatirlari(aktif).length > 0 ? (
            <View style={[s.pasifler, { backgroundColor: saydam(altin, 0.06) }]}>
              {pasifSatirlari(aktif).map(p => (
                <View key={p.anahtar} style={s.pasif}>
                  <View style={[s.nokta, { backgroundColor: altin }]} />
                  <Text style={[inter(11, 'medium'), s.esnek, { color: saydam(metin, 0.6) }]}>{p.etiket}</Text>
                  {p.deger !== null ? <Text style={[inter(12, 'bold'), { color: altin }]}>{p.deger}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : (
        <View style={s.kilit}>
          <Ikon ad="lock.fill" boy={moderateScale(16)} renk={saydam(metin, 0.25)} />
          <View style={s.esnekAralik}>
            <Text style={[inter(11, 'medium'), s.italik, { color: saydam(metin, 0.4) }]}>{t('activity.badge.incomplete')}</Text>
            <SkYazi rol="bilgi" renk={saydam(metin, 0.45)}>
              {t('lfa.passive.badgeRule')}
            </SkYazi>
          </View>
        </View>
      )}
    </View>
  );
};

const EkipmanBolumu: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  // iOS `.onAppear { fetchAllBadgeSlots() }` + `.onAppear { fetchBadgeStatus() }`.
  const uid = useAuthStore(state => state.user?.uid);
  const yuvaSorgusu = useRozetYuvalari();
  const rozetSorgusu = useBadgeStatus();
  const { data: yuvalar } = yuvaSorgusu;
  const { data: rozet, isLoading: rozetYukleniyor } = rozetSorgusu;
  // Blok 375 · KARAR 93 — cevapsız istek sessiz kalmaz (iOS `badgeSlotsHali` · `badgeHali`).
  const yuvaHali = rozetHaliOku(uid, yuvaSorgusu);
  const rozetHali = rozetHaliOku(uid, rozetSorgusu);
  const { data: lfaKalemleri } = useLFAGameItems();
  const lfaEsyalari = lfaKalemleri?.data;

  const dokun = (yol: SkYol) => {
    fx.his('light');
    yolYurut(yol, navigation as never);
  };

  return (
    <View testID="ekipman-bolumu">
      <BolumEtiketi baslik={t('activity.section.equipment')} r={r} />
      <View style={s.yuvalar}>
        {YUVALAR.map(y => (
          <YuvaKarti key={y.no} yuva={y} veri={yuvalar?.find(v => v.slot === y.no)} bilinmiyor={!!yuvaHali} r={r} dokun={dokun} />
        ))}
      </View>
      {!yuvalar?.length && yuvaHali ? <HalSatiri testID="ekipman-yuva-hali" hal={yuvaHali} r={r} /> : null}
      {rozet ? (
        <RozetBolumu rozet={rozet} yuvalar={yuvalar} lfaEsyalari={lfaEsyalari} r={r} dokun={yol => yolYurut(yol, navigation as never)} />
      ) : rozetYukleniyor ? (
        <View testID="ekipman-rozet-yukleniyor" style={s.yukleniyor}>
          <ActivityIndicator color={r('metin', K.white)} />
        </View>
      ) : rozetHali ? (
        <HalSatiri testID="ekipman-rozet-hali" hal={rozetHali} r={r} />
      ) : null}
    </View>
  );
};

/** iOS `SKYuzeyDurumu` — tek satır hâl (OFFLINE · kapalı · hesap), onaylı söz. */
const HalSatiri: React.FC<{ testID: string; hal: RozetHali; r: Renk }> = ({ testID, hal, r }) => (
  <SkYazi testID={testID} rol="satirMetni" renk={r('soluk', K.white40)} tekSatir style={s.halSatiri}>
    {rozetHaliMetni(hal)}
  </SkYazi>
);

const s = StyleSheet.create({
  halSatiri: { marginHorizontal: horizontalScale(16), marginTop: verticalScale(8) },
  kirp: { overflow: 'hidden' },
  etiket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(24),
  },
  tik: { width: moderateScale(3), height: moderateScale(12), borderRadius: 2 },
  cizgiKap: { flex: 1, height: 1 },
  yuvalar: {
    flexDirection: 'row',
    gap: horizontalScale(12),
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
  },
  yuva: {
    width: horizontalScale(80),
    alignItems: 'center',
    gap: verticalScale(6),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(12),
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  ikonBlok: { width: horizontalScale(48), height: horizontalScale(48), alignItems: 'center', justifyContent: 'center' },
  halkaDis: { position: 'absolute', width: horizontalScale(48), height: horizontalScale(48), borderRadius: horizontalScale(24), borderWidth: 1 },
  halkaIc: { position: 'absolute', width: horizontalScale(42), height: horizontalScale(42), borderRadius: horizontalScale(21), borderWidth: 0.5 },
  plaka: { position: 'absolute', width: horizontalScale(36), height: horizontalScale(36), borderRadius: moderateScale(8), borderWidth: 0.8 },
  muhur: {
    position: 'absolute',
    top: horizontalScale(24) - verticalScale(18) - moderateScale(5),
    left: horizontalScale(24) + horizontalScale(18) - horizontalScale(16),
    paddingHorizontal: horizontalScale(4),
    borderRadius: 99,
  },
  iz05: { letterSpacing: 0.5 },
  cubuk: { height: verticalScale(6), borderRadius: moderateScale(4), overflow: 'hidden' },
  cubukDolgu: { height: '100%' },
  soguk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(12),
    borderWidth: 1,
  },
  kareler: { flexDirection: 'row', gap: horizontalScale(4) },
  kesikKare: { width: moderateScale(18), height: moderateScale(18), borderRadius: moderateScale(4), borderWidth: 1, borderStyle: 'dashed' },
  kesikKucuk: { width: moderateScale(11), height: moderateScale(11), borderRadius: moderateScale(2), borderWidth: 1, borderStyle: 'dashed' },
  esnek: { flex: 1 },
  esnekAralik: { flex: 1, gap: 2 },
  rozetKart: {
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
    padding: horizontalScale(12),
    gap: verticalScale(12),
    borderRadius: moderateScale(12),
  },
  altinKenar: { borderRadius: moderateScale(12), borderWidth: 1.5 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: horizontalScale(16) },
  cip: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(4) },
  aktif: { gap: verticalScale(8) },
  aktifUst: { flexDirection: 'row', alignItems: 'flex-start', gap: horizontalScale(8) },
  pasifler: { gap: verticalScale(4), padding: horizontalScale(8), borderRadius: moderateScale(8) },
  pasif: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(6) },
  nokta: { width: moderateScale(5), height: moderateScale(5), borderRadius: moderateScale(3) },
  kilit: { flexDirection: 'row', alignItems: 'flex-start', gap: horizontalScale(8), paddingTop: verticalScale(4) },
  italik: { fontStyle: 'italic' },
  yukleniyor: { alignItems: 'center', paddingVertical: verticalScale(16) },
});

export default EkipmanBolumu;
