/**
 * Activity DAILY CHALLENGE kartı — iOS 72a330b9 `NewComponents/Activity/DailyChallengeActivityCard`
 * aynası (Blok 158). Daily Challenge sayfasının görsel kimliğiyle kompakt giriş: HoloFrame (amber,
 * köşe etiketi `daily.op.short`) · halka + glif · DAILY OPERATION · modifier adı + gövde (sunucunun
 * `tr` alanı, tek kapı `gosterilenAd/Aciklama`) · ödül çarpanı çipi (yalnız ≠ 1; altın yalnız > 1) ·
 * UTC sayacı (kadans kalan süreye göre; okunamazsa `daily.card.syncing`) · ENTER →.
 * Veri YALNIZ `GET /daily-challenge/today` (`useGunlukDurumu`); görev okunmadıysa SIFIR iz (iOS:
 * sahte "Today's Mission" basılmaz) ama okuma her görünüşte tetiklenir (iOS `.onAppear { fetchToday }`).
 * Kart katmanı: `repeatForever` yok. Dokunuş: `.tab` + light → Daily Challenge.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import { SkYazi } from '../../../../sk/kabuk/SkYazi';
import { dilKodu, t } from '../../../../sk/ekranlar/ilerleme/dil';
import { IlerlemeIkon } from '../../../../sk/ekranlar/ilerleme/ikon';
import { HoloCerceve, inter, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { useGunlukDurumu } from '../../../../sk/ekranlar/ilerleme/durum';
import { carpanMetni, gosterilenAciklama, gosterilenAd, kadans, kalanSaniye, saat } from '../../../../sk/ekranlar/ilerleme/kurallar';
import { saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { EKSTRA_SOZ, carpanAltinMi, carpanCipiVar } from '../../../../sk/ekranlar/aktivite/ekstra';
import { horizontalScale, verticalScale } from '../../../../utils/metrics';

const GunlukGorevKarti: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  const gorev = useGunlukDurumu(x => x.gorev);
  const gorevOku = useGunlukDurumu(x => x.gorevOku);
  const [simdi, setSimdi] = useState(() => new Date());
  useEffect(() => {
    gorevOku();
  }, [gorevOku]);
  const kalan = gorev ? kalanSaniye(gorev.resetsAt, simdi) : null;
  useEffect(() => {
    if (!gorev) return;
    const z = setTimeout(() => setSimdi(new Date()), kadans(kalan) * 1000);
    return () => clearTimeout(z);
  }, [gorev, simdi, kalan]);
  if (!gorev) return null;

  const m = gorev.modifier;
  const dil = dilKodu();
  const amber = r('amber', K.lfaAmber);
  const altin = r('altinMetin', K.hFFB800);
  const metin = r('metin', K.white);
  const murekkep = r('vurguUstu', K.black);
  const altinCip = carpanAltinMi(m);
  const cipRengi = altinCip ? altin : saydam(metin, 0.65);
  return (
    <View style={s.dis}>
      <Pressable
        testID="activity-gunluk-gorev"
        accessibilityRole="button"
        onPress={() => {
          fx.eylem('tab', 'light');
          yolYurut('dailyChallenge', navigation as never);
        }}
      >
        <HoloCerceve vurgu={amber} etiket={t('daily.op.short')} style={s.ic}>
          <View style={s.ustSatir}>
            <View style={s.kahraman}>
              <View style={[s.halka, { borderColor: saydam(amber, 0.45) }]} />
              <Svg width={46} height={46} style={StyleSheet.absoluteFill}>
                <Defs>
                  <RadialGradient id="gunlukIsilti" cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={amber} stopOpacity={0.3} />
                    <Stop offset="1" stopColor={amber} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={23} cy={23} r={23} fill="url(#gunlukIsilti)" />
              </Svg>
              <IlerlemeIkon ad="calendar.badge.clock" boy={20} renk={altin} />
            </View>
            <View style={s.icerik}>
              <SkYazi rol="bolum" renk={amber}>{t('daily.op.title')}</SkYazi>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[inter(16, 'bold'), { color: metin }]}>
                {gosterilenAd(m, dil)}
              </Text>
              <Text numberOfLines={2} style={[inter(11, 'medium'), { color: saydam(metin, 0.65) }]}>
                {gosterilenAciklama(m, dil)}
              </Text>
            </View>
            {carpanCipiVar(m) ? (
              <View
                testID={altinCip ? 'activity-gunluk-carpan-altin' : 'activity-gunluk-carpan'}
                style={[s.cip, { backgroundColor: saydam(altinCip ? altin : metin, 0.12 * (altinCip ? 1 : 0.35)), borderColor: saydam(altinCip ? altin : metin, altinCip ? 0.4 : 0.14) }]}
              >
                <SkYazi rol="bolum" renk={cipRengi}>{t('daily.ch.rewardScale', carpanMetni(m.bonusMultiplier, dil))}</SkYazi>
              </View>
            ) : null}
          </View>
          <View style={s.altSatir}>
            <View style={[s.sayac, { backgroundColor: saydam(amber, 0.12), borderColor: saydam(amber, 0.4) }]}>
              <IlerlemeIkon ad="timer" boy={11} renk={amber} />
              <Text style={[mono(13, '900'), { color: metin }]}>{kalan === null ? t('daily.card.syncing') : saat(kalan)}</Text>
              <SkYazi rol="satir" renk={saydam(metin, 0.4)}>{EKSTRA_SOZ.utc}</SkYazi>
            </View>
            <View style={s.esnek} />
            <View style={[s.cta, { shadowColor: amber }]}>
              <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 30">
                <Defs>
                  <LinearGradient id="gunlukGir" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={amber} />
                    <Stop offset="1" stopColor={altin} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={100} height={30} rx={15} fill="url(#gunlukGir)" />
              </Svg>
              <Text style={[mono(12, '900'), s.iz15, { color: murekkep }]}>{t('etiket.enter')}</Text>
              <IlerlemeIkon ad="arrow.right" boy={11} renk={murekkep} />
            </View>
          </View>
        </HoloCerceve>
      </Pressable>
    </View>
  );
};

export default GunlukGorevKarti;

const s = StyleSheet.create({
  dis: { marginHorizontal: horizontalScale(16), marginTop: verticalScale(20) },
  ic: { padding: 12, gap: verticalScale(12) },
  ustSatir: { flexDirection: 'row', alignItems: 'flex-start', gap: horizontalScale(12) },
  kahraman: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  halka: { position: 'absolute', width: 54, height: 54, borderRadius: 27, borderWidth: 1 },
  icerik: { flex: 1, gap: verticalScale(4) },
  cip: { paddingHorizontal: horizontalScale(8), paddingVertical: verticalScale(4), borderRadius: 999, borderWidth: 0.5 },
  altSatir: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(8) },
  sayac: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(6),
    borderRadius: 999,
    borderWidth: 0.5,
  },
  esnek: { flex: 1 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: 999,
    overflow: 'visible',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  iz15: { letterSpacing: 1.5 },
});
