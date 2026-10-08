/**
 * STREAK HUB (A-18; iOS `View/Main/Streak/StreakHubView.swift` @ 4e6228de).
 *
 * Günlük LFA alışkanlık panosu. Streak = günde BİR NİTELİKLİ EYLEM (zincir ·
 * pozisyon kapanışı · görev claim'i — sunucunun `recordActivity`si). Veri
 * `/intel/progress`; THE ROAD kırılması ve basamak töreni aynı yanıttan.
 *
 * Bölümler (iOS sırası): LFA mod kartı · başlık + ⓘ · kahraman · THE ROAD ·
 * gün sınırı · zincir/efor · drop merdiveni · rozet merdiveni · istatistik ·
 * nasıl işler · oyna.
 *
 * Kurallar iOS'taki gibi (gerekçeler `kurallar.ts` başlığında):
 *   · KIRIK SERİ SAYI GÖSTERMEZ (`DurustSeri`) — kahraman, rozet, rekor ve düğme
 *     aynı kuraldan okur
 *   · ZERO LAW — 0 yerine DAY ONE / NOT YET / UNMARKED / UNMEASURED
 *   · OKUNAMAZSA 0 DEĞİL — `/intel/progress` okunmadıysa (ya da sunucu bir alanı
 *     söylemediyse) DAY ONE/NOT YET da basılmaz: `—`, ses "CONNECTING…" (RN-okunamaz)
 *   · SIFIRDA ROZET ÇİZİLMEZ — yer korunur, işaret yok
 *   · ÖDENMEYECEK PARA VAAT EDİLMEZ — `dailyRewardEligible`
 *   · THE ROAD kartında düğme/para/geri sayım YOK (kalıcı yasak)
 *
 * Android farkları (DURUM'da): coachmark turu (TutorialCoordinator) RN'de yok;
 * kuşanılan doktrin (Ryu Etkisi) RN'de yok → iOS'un "kuşanma yoksa" dalı
 * çizilir; `gameActionPerformed` yerine odakta + çek-yenile.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema, type Tema } from '../../tema';
import { yolYurut } from '../../kabuk/yol';
import { yolAdi } from '../../kabuk/sozlesme';
import { skT } from '../../kabuk/dil';
import { SifirYasasi } from '../../sifir/sifir';
import { his } from '../../kabuk/his';
import { p1xIsaretli, seciliParaDili } from '../../para/sanalDolar';
import { dilKodu, t } from './dil';
import { IlerlemeIkon } from './ikon';
import {
  DROP_KADEMELERI,
  DayClock,
  DurustSeri,
  SERI_KADEMELERI,
  ZeroLaw,
  aktiflikFazi,
  girisGunu,
  kadans,
  oranMetni,
  rekoraKalan,
  seriKademesi,
  yarinOdulu,
  yolTarihi,
  type DropKademesi,
  type SeriKademesi,
} from './kurallar';
import { useSeriDurumu } from './durum';
import type { SeriIlerlemesi, YolKirilmasi } from './tipler';
import { LfaModKarti } from './LfaModSecici';
import { StreakEgitimSayfasi } from './StreakEgitimSayfasi';
import { Bas, EkranKabugu, Hale, Kart, SeriRozeti, Yazi, alfa, hex, inter, kademeRengi, mono, renkCoz } from './ortak';

/** iOS `StreakPalette`. */
const palet = (tema: Tema) => ({
  derinBas: hex(tema, 'derinlik'),
  derinSon: tema.ad === 'pro' ? '#1A2345' : hex(tema, 'girdi'),
  lazer: hex(tema, 'vurgu'),
  isi: hex(tema, 'amber'),
  alev: hex(tema, 'zarar'),
  akis: hex(tema, 'menekse'),
  parlak: hex(tema, 'metinYumusak'),
  soluk: hex(tema, 'soluk'),
});

export const StreakHubEkrani: React.FC<{ gomulu?: boolean }> = ({ gomulu }) => {
  const tema = useTema();
  const p = palet(tema);
  const ilerleme = useSeriDurumu(s => s.ilerleme);
  const okunuyor = useSeriDurumu(s => s.okunuyor);
  const kirilma = useSeriDurumu(s => s.kirilma);
  const oku = useSeriDurumu(s => s.oku);
  const [egitim, setEgitim] = useState(false);
  const ad = yolAdi('streakHub');

  useFocusEffect(
    useCallback(() => {
      oku();
    }, [oku]),
  );

  // Okunmadıysa `undefined` (bilinmiyor) — 0 değil; DAY ONE bir sıfır iddiasıdır.
  const seri = ilerleme ? DurustSeri.gosterilecek(ilerleme.currentStreak, ilerleme.lastActiveDate) : undefined;

  return (
    <EkranKabugu
      testID="streak-hub"
      baslik={ad ? skT(ad.dilAnahtari, ad.ad) : 'LFA Hub'}
      gomulu={gomulu}
      yenile={oku}
      yenileniyor={okunuyor && !!ilerleme}
      ust={<LfaModKarti simdiki="hub" />}
    >
      <View style={stiller.govde}>
        <SayfaBasligi p={p} acEgitim={() => setEgitim(true)} />
        <Kahraman p={p} ilerleme={ilerleme} seri={seri} />
        {kirilma ? <YolKirilmaKarti p={p} k={kirilma} /> : null}
        <GunSiniri p={p} />
        <ZincirEforSatiri p={p} ilerleme={ilerleme} />
        <DropKarti p={p} />
        {/* Bilinmeyen seride merdiven kilitli çizilir: kazanılmış basamak İDDİA edilmez. */}
        <RozetMerdiveni p={p} seri={seri ?? 0} />
        <IstatistikSatiri p={p} ilerleme={ilerleme} seri={seri} />
        <NasilKarti p={p} />
        {/* Düğme bir eylem etiketidir, değer değil: bilinmeyen seride "zinciri başlat" der. */}
        <OynaDugmesi seri={seri ?? 0} />
        <View style={stiller.height40} />
      </View>
      <StreakEgitimSayfasi acik={egitim} kapat={() => setEgitim(false)} />
    </EkranKabugu>
  );
};

type P = ReturnType<typeof palet>;

// ── Başlık ───────────────────────────────────────────────────────────────

const SayfaBasligi: React.FC<{ p: P; acEgitim: () => void }> = ({ p, acEgitim }) => (
  <View style={[stiller.satir, stiller.paddingTop8]}>
    <IlerlemeIkon ad="flame.fill" boy={13} renk={p.isi} />
    <Yazi rol="bolum" renk={p.isi} style={stiller.flex1}>
      {t('streak.hub.protocol')}
    </Yazi>
    <Bas
      testID="streak-hub-bilgi"
      accessibilityLabel={t('streak.tut.title')}
      onPress={acEgitim}
      style={[stiller.bilgi, { backgroundColor: alfa(p.derinSon, 0.5), borderColor: alfa(p.soluk, 0.15) }]}
    >
      <IlerlemeIkon ad="info.circle" boy={16} renk={p.soluk} />
    </Bas>
  </View>
);

// ── Kahraman ─────────────────────────────────────────────────────────────

/** Okunamayan değerin sesi (üst çubukla aynı: iOS `seri: nil`). */
const soruluyor = () => skT('sk.m3.durum.soruluyor', 'CONNECTING…');

/**
 * Günün YUMUŞAK NABZI: seri değişince tek sefer (seremoni sunucuda, burada çiftlenmez).
 * iOS `.onChange(of: currentStreak) { old, new in guard let new, new > 0, old != new }`:
 * onChange açılıştaki değeri görmez (önceki = ilk değer), ama boş → değer geçişi (ilk
 * okuma) bir değişikliktir ve çalar. Depo paylaşımlı (`useSeriDurumu`, iOS EnvironmentObject).
 */
export const useGununNabzi = (ham: number | undefined) => {
  const nabiz = useRef(new Animated.Value(1)).current;
  const onceki = useRef(ham);
  useEffect(() => {
    if (ham !== undefined && ham > 0 && onceki.current !== ham) {
      his('medium');
      Animated.sequence([
        Animated.spring(nabiz, { toValue: 1.08, useNativeDriver: true, speed: 30, bounciness: 10 }),
        Animated.spring(nabiz, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 6 }),
      ]).start();
    }
    onceki.current = ham;
  }, [ham, nabiz]);
  return nabiz;
};

const Kahraman: React.FC<{ p: P; ilerleme?: SeriIlerlemesi; seri?: number }> = ({ p, ilerleme, seri }) => {
  const renk = seri !== undefined && seri > 0 ? p.isi : p.soluk;
  const nabiz = useGununNabzi(ilerleme?.currentStreak);

  const faz = aktiflikFazi(ilerleme?.lastActiveDate);
  const odul = yarinOdulu(seri ?? 0, faz.kirik, ilerleme?.dailyRewardEligible);
  const fazRengi = { soluk: p.soluk, vurgu: p.lazer, amber: p.isi, zarar: p.alev }[faz.renk];

  return (
    <Kart testID="streak-kahraman" style={stiller.kahraman}>
      <Animated.View
        style={[stiller.kahramanSayi, { transform: [{ scale: nabiz }] }]}
        accessible
        accessibilityLabel={seri === undefined ? soruluyor() : ZeroLaw.daysVoice(seri)}
      >
        {seri === undefined ? (
          <Text testID="streak-sayi" style={[mono(32, '900'), { color: p.soluk }]}>
            {SifirYasasi.unknownTight}
          </Text>
        ) : seri > 0 ? (
          <Text testID="streak-sayi" style={[mono(80, '900'), stiller.textShadowRadius14, { color: p.parlak, textShadowColor: alfa(renk, 0.35) }]}>
            {seri}
          </Text>
        ) : (
          <Text testID="streak-sayi" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[mono(32, '900'), stiller.letterSpacing7, { color: p.parlak }]}>
            {ZeroLaw.dayOne}
          </Text>
        )}
      </Animated.View>
      {/* SIFIRDA ROZET ÇİZİLMEZ: yer korunur (0→1 geçişinde sıçrama yok), işaret yok. */}
      <View style={stiller.kahramanRozet} testID={seri !== undefined && seri > 0 ? 'streak-rozet' : 'streak-rozet-bos'}>
        {seri !== undefined && seri > 0 ? <SeriRozeti seri={seri} boy={48} hale /> : null}
      </View>
      {/* Okunmadıysa alt satır, faz ve yarının ödülü YOK: üçü de seriden/tarihten türer (uydurulmaz). */}
      {seri === undefined ? null : (
        <>
          <Text style={[inter(13, 'semibold'), stiller.letterSpacing2TextTransformUppercase, { color: p.soluk }]}>
            {t(seri > 0 ? 'streak.hero.sub.days' : 'streak.hero.sub.start')}
          </Text>
          <View style={[stiller.satir, stiller.paddingTop8Gap6]}>
            <View style={[stiller.fazNokta, { backgroundColor: fazRengi }]} />
            <Text testID="streak-faz" style={[inter(12, 'semibold'), { color: fazRengi }]}>
              {t(faz.anahtar)}
            </Text>
          </View>
          <View style={[stiller.satir, stiller.paddingTop6Gap4]} testID="streak-yarin">
            <IlerlemeIkon ad="sparkles" boy={10} renk={alfa(p.lazer, 0.7)} />
            {odul.tur === 'vaat' ? (
              <>
                <Text style={[inter(11, 'medium'), { color: p.soluk }]}>{t(odul.anahtar)}</Text>
                <Text style={[inter(11, 'bold'), { color: p.lazer }]}>{p1xIsaretli(odul.k * 1000, seciliParaDili())}</Text>
              </>
            ) : (
              <Text style={[inter(11, 'medium'), stiller.flexShrink1, { color: p.soluk }]}>{t(odul.anahtar)}</Text>
            )}
          </View>
        </>
      )}
    </Kart>
  );
};

// ── THE ROAD · kırılma gerçeği ───────────────────────────────────────────
// ⛔ KALICI YASAK: bu karta dondurma, telafi, "kurtar", reklam, Gold onarımı,
// geri sayım, "son şans", başka oyuncunun serisi EKLENMEZ. Yalnız GERÇEK.

const YolKirilmaKarti: React.FC<{ p: P; k: YolKirilmasi }> = ({ p, k }) => {
  const bitti = k.bitti ? yolTarihi(k.bitti, dilKodu()) : null;
  const gunler = t('road.break.days', k.gun) + (bitti ? ' ' + t('road.break.ended', bitti) : '');
  return (
    <Kart testID="streak-yol-kirilmasi" style={stiller.gap8}>
      <View style={stiller.satir}>
        <IlerlemeIkon ad="figure.walk" boy={12} renk={p.alev} />
        <Yazi rol="bolum" renk={p.alev}>{t('road.break.title')}</Yazi>
      </View>
      <Text style={[inter(13, 'semibold'), { color: p.parlak }]}>{gunler}</Text>
      <Text style={[inter(12, 'medium'), { color: p.soluk }]}>{t('road.break.longest', k.enUzun)}</Text>
      {k.muhur > 0 ? <Text style={[inter(12, 'medium'), { color: p.soluk }]}>{t('road.break.marks')}</Text> : null}
      <Yazi rol="mantra" renk={p.lazer} style={stiller.paddingTop2}>
        {t('road.break.dayOne')}
      </Yazi>
    </Kart>
  );
};

// ── Gün sınırı (kadanslı geri sayım) ─────────────────────────────────────

export const GunSiniri: React.FC<{ p: P }> = ({ p }) => {
  const [simdi, setSimdi] = useState(() => new Date());
  useEffect(() => {
    // Kadans kalan süreden türer (PK-teknik-21): reset saatler ötedeyken dakikada bir.
    const z = setTimeout(() => setSimdi(new Date()), kadans(DayClock.timeUntilReset(simdi)) * 1000);
    return () => clearTimeout(z);
  }, [simdi]);
  const son = DayClock.isFinalHour(simdi);
  const renk = son ? alfa(p.isi, 0.95) : p.soluk;
  const saatMetni = DayClock.localResetClock(simdi);
  return (
    <View
      testID="streak-gun-siniri"
      accessible
      accessibilityLabel={t('streak.dayBoundary.voice', saatMetni)}
      style={[stiller.gunSiniri, { backgroundColor: alfa('#FFFFFF', 0.04) }]}
    >
      <IlerlemeIkon ad="clock" boy={9} renk={renk} />
      <Text style={[mono(9, '600'), stiller.flex1, { color: renk }]}>{t('streak.dayBoundary', saatMetni)}</Text>
      <Text testID="streak-geri-sayim" style={[mono(10, '700'), { color: renk }]}>
        {DayClock.countdownText(simdi)}
      </Text>
    </View>
  );
};

// ── Zincir + efor ────────────────────────────────────────────────────────

const ZincirEforSatiri: React.FC<{ p: P; ilerleme?: SeriIlerlemesi }> = ({ p, ilerleme }) => {
  // Sunucu bu alanları HER ZAMAN yollar; yoksa söylenmedi → "—" (NOT YET/UNMEASURED değil).
  const zincir = ilerleme?.currentChainCount;
  const enUzunZincir = ilerleme?.longestChainCount;
  const aps = ilerleme?.bestPeakAps;
  const bilinmiyor = SifirYasasi.unknownTight;
  return (
    <View style={stiller.ikili}>
      <OlcuKaro
        p={p}
        testID="streak-zincir"
        etiket={t('streak.metric.chains')}
        deger={zincir === undefined ? bilinmiyor : ZeroLaw.count(zincir)}
        ipucu={enUzunZincir === undefined ? bilinmiyor : enUzunZincir > 0 ? t('streak.metric.best', enUzunZincir) : ZeroLaw.unmarked}
        ses={zincir === undefined ? soruluyor() : ZeroLaw.countVoice(zincir, t('a11y.noun.chains'))}
      />
      <OlcuKaro
        p={p}
        testID="streak-efor"
        etiket={t('streak.metric.effort')}
        deger={aps === undefined ? bilinmiyor : ZeroLaw.measure(aps)}
        ipucu={aps === undefined ? bilinmiyor : aps > 0 ? 'APS MR' : ZeroLaw.unmarked}
        ses={aps === undefined ? soruluyor() : ZeroLaw.measureVoice(aps, t('a11y.noun.peakEffort'))}
      />
    </View>
  );
};

const OlcuKaro: React.FC<{ p: P; etiket: string; deger: string; ipucu: string; ses: string; testID: string }> = ({
  p,
  etiket,
  deger,
  ipucu,
  ses,
  testID,
}) => {
  const kelime = ZeroLaw.isWord(deger);
  const aralik = kelime ? 1.5 : 0;
  return (
    <Kart testID={testID} style={stiller.karo}>
      <View accessible accessibilityLabel={ses} style={stiller.gap6}>
        <Yazi rol="satir" renk={p.soluk}>{etiket}</Yazi>
        <View style={stiller.height34JustifyContentCenter}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[mono(kelime ? 15 : 28, '900'), { color: p.parlak, letterSpacing: aralik }]}>
            {deger}
          </Text>
        </View>
        <Text style={[mono(9, '500'), stiller.letterSpacing1, { color: p.soluk }]}>{ipucu}</Text>
      </View>
    </Kart>
  );
};

// ── Drop merdiveni ───────────────────────────────────────────────────────

const DropKarti: React.FC<{ p: P }> = ({ p }) => {
  const tema = useTema();
  return (
    <Kart testID="streak-drop" style={stiller.gap12}>
      <View style={stiller.satir}>
        <Yazi rol="bolum" renk={p.lazer} style={stiller.flex1}>{t('streak.drop.title')}</Yazi>
        <Yazi rol="satir" renk={p.soluk}>{t('streak.drop.badge.perTap')}</Yazi>
      </View>
      <View style={stiller.gap8}>
        {DROP_KADEMELERI.map(k => (
          <DropSatiri key={k.sira} p={p} k={k} renk={renkCoz(tema, k.renk)} />
        ))}
      </View>
      <Yazi rol="mantra" renk={alfa(p.soluk, 0.9)} style={stiller.paddingTop2}>
        {t('streak.drop.none')}
      </Yazi>
      <Text style={[mono(10, '500'), stiller.letterSpacing05PaddingTop2, { color: p.soluk }]}>{t('streak.drop.chain')}</Text>
    </Kart>
  );
};

const DropSatiri: React.FC<{ p: P; k: DropKademesi; renk: string }> = ({ p, k, renk }) => {
  // Taban oran — istemci HİÇBİR hesap yapmaz (uydurma çarpım sökülmüştü).
  const ilerleme = Math.min(k.oran / 100, 1);
  return (
    <View style={stiller.satir} testID={`streak-drop-${k.ad}`}>
      <View style={[stiller.dropNokta, { backgroundColor: alfa(renk, 0.85) }]} />
      <Yazi rol="bolum" renk={alfa(renk, 0.95)} style={stiller.width60}>{k.ad}</Yazi>
      <View style={[stiller.dropCubuk, { backgroundColor: alfa(p.derinBas, 0.55) }]}>
        <View style={[stiller.height4BorderRadius2MinWidth2, { backgroundColor: alfa(renk, 0.85), width: `${ilerleme * 100}%` }]} />
      </View>
      <Text style={[mono(10, '700'), stiller.width58TextAlignRight, { color: p.parlak }]}>{oranMetni(k.oran, dilKodu())}</Text>
    </View>
  );
};

// ── Rozet merdiveni ──────────────────────────────────────────────────────

const RozetMerdiveni: React.FC<{ p: P; seri: number }> = ({ p, seri }) => {
  const simdiki = seriKademesi(seri);
  // t7 (giriş) solda, t1 (efsane) sağda — merdiven soldan sağa tırmanır.
  const sira = [...SERI_KADEMELERI].reverse();
  return (
    <Kart testID="streak-rozetler" style={stiller.gap12}>
      <View style={stiller.satir}>
        <IlerlemeIkon ad="rectangle.3.group.fill" boy={14} renk={p.akis} />
        <Text style={[inter(14, 'bold'), { color: p.parlak }]}>{t('streak.badges.title')}</Text>
      </View>
      <View style={[stiller.satir, stiller.alignItemsFlexstartGap4]}>
        {sira.map(k => (
          <RozetBasamagi key={k} p={p} k={k} seri={seri} simdiki={simdiki} />
        ))}
      </View>
    </Kart>
  );
};

const RozetBasamagi: React.FC<{ p: P; k: SeriKademesi; seri: number; simdiki: SeriKademesi }> = ({ p, k, seri, simdiki }) => {
  const tema = useTema();
  // Kazanılmış = mevcut kademe ve altı; SIFIR seride HİÇBİRİ.
  const kazanildi = seri > 0 && k >= simdiki;
  const mevcut = seri > 0 && k === simdiki;
  const aksan = kademeRengi(tema, k);
  return (
    <View style={stiller.basamak} testID={`streak-basamak-${k}${mevcut ? '-mevcut' : kazanildi ? '-kazanildi' : '-kilitli'}`}>
      <View style={stiller.basamakRozet}>
        {mevcut ? <Hale renk={aksan} cap={56} yaricap={30 / 56} /> : null}
        <SeriRozeti kademe={k} boy={34} soluk={!kazanildi} />
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={[inter(8, 'bold'), { color: mevcut ? aksan : alfa(p.soluk, kazanildi ? 0.9 : 0.5) }]}
      >
        {t('streak.frame.dayPlus', girisGunu(k))}
      </Text>
    </View>
  );
};

// ── İstatistik ───────────────────────────────────────────────────────────

const IstatistikSatiri: React.FC<{ p: P; ilerleme?: SeriIlerlemesi; seri?: number }> = ({ p, ilerleme, seri }) => {
  // `longestStreak`/`totalExecutions` çözücüde zorunlu: yalnız okunmadıysa bilinmiyor.
  if (!ilerleme || seri === undefined) {
    const b = SifirYasasi.unknownTight;
    return (
      <View style={stiller.ikili}>
        <KucukKaro p={p} testID="streak-en-uzun" etiket={t('streak.stat.longest')} deger={b} ses={soruluyor()} />
        <KucukKaro p={p} testID="streak-oyun" etiket={t('streak.stat.totalPlays')} deger={b} ses={soruluyor()} />
        <KucukKaro p={p} testID="streak-rekora" etiket={t('streak.stat.toRecord')} deger={b} ses={soruluyor()} />
      </View>
    );
  }
  const enUzun = ilerleme.longestStreak;
  const oyun = ilerleme.totalExecutions;
  return (
    <View style={stiller.ikili}>
      <KucukKaro p={p} testID="streak-en-uzun" etiket={t('streak.stat.longest')} deger={ZeroLaw.record(enUzun)} ses={ZeroLaw.recordVoice(enUzun, t('a11y.noun.longestStreak'))} />
      <KucukKaro p={p} testID="streak-oyun" etiket={t('streak.stat.totalPlays')} deger={ZeroLaw.count(oyun)} ses={ZeroLaw.countVoice(oyun, t('a11y.noun.plays'))} />
      <KucukKaro p={p} testID="streak-rekora" etiket={t('streak.stat.toRecord')} deger={rekoraKalan(enUzun, seri)} />
    </View>
  );
};

const KucukKaro: React.FC<{ p: P; etiket: string; deger: string; ses?: string; testID: string }> = ({ p, etiket, deger, ses, testID }) => {
  const kelime = ZeroLaw.isWord(deger);
  const aralik = kelime ? 1 : 0;
  return (
    <Kart testID={testID} style={stiller.karo}>
      <View accessible accessibilityLabel={ses ?? `${etiket} ${deger}`} style={stiller.gap4}>
        <Yazi rol="satir" renk={p.soluk}>{etiket}</Yazi>
        <View style={stiller.height28JustifyContentCenter}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[mono(kelime ? 11 : 22, '900'), { color: p.parlak, letterSpacing: aralik }]}>
            {deger}
          </Text>
        </View>
      </View>
    </Kart>
  );
};

// ── Nasıl işler · oyna ───────────────────────────────────────────────────

const NasilKarti: React.FC<{ p: P }> = ({ p }) => (
  <Kart style={stiller.gap8}>
    <View style={stiller.satir}>
      <IlerlemeIkon ad="scope" boy={16} renk={p.lazer} />
      <Yazi rol="bolum" renk={p.lazer}>{t('streak.how.title')}</Yazi>
    </View>
    <Text style={[inter(13, 'regular'), stiller.lineHeight19, { color: p.soluk }]}>{t('streak.how.body')}</Text>
  </Kart>
);

const OynaDugmesi: React.FC<{ seri: number }> = ({ seri }) => {
  const tema = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  return (
    <Bas
      testID="streak-oyna"
      onPress={() => yolYurut('lfaPlay', navigation)}
      style={[stiller.oyna, { backgroundColor: hex(tema, 'vurgu') }]}
    >
      <IlerlemeIkon ad="scope" boy={13} renk={tema.renk.vurguUstu} />
      <Text style={[mono(13, '900'), stiller.letterSpacing2, { color: tema.renk.vurguUstu }]}>
        {t(seri > 0 ? 'streak.cta.continue' : 'streak.cta.begin')}
      </Text>
    </Bas>
  );
};

const stiller = StyleSheet.create({
  govde: { paddingHorizontal: 16, gap: 20 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bilgi: { width: 28, height: 28, borderRadius: 14, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  kahraman: { alignItems: 'center', gap: 8, marginTop: 8 },
  kahramanSayi: { height: 96, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  kahramanRozet: { height: 48, alignItems: 'center', justifyContent: 'center' },
  fazNokta: { width: 8, height: 8, borderRadius: 4 },
  gunSiniri: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  ikili: { flexDirection: 'row', gap: 8 },
  karo: { flex: 1 },
  dropNokta: { width: 6, height: 6, borderRadius: 3 },
  dropCubuk: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  basamak: { flex: 1, alignItems: 'center', gap: 4 },
  basamakRozet: { height: 56, width: 56, alignItems: 'center', justifyContent: 'center' },
  oyna: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 12, marginTop: 8 },
  letterSpacing2: { letterSpacing: 2 },
  lineHeight19: { lineHeight: 19 },
  gap8: { gap: 8 },
  height28JustifyContentCenter: { height: 28, justifyContent: 'center' },
  gap4: { gap: 4 },
  alignItemsFlexstartGap4: { alignItems: 'flex-start', gap: 4 },
  gap12: { gap: 12 },
  width58TextAlignRight: { width: 58, textAlign: 'right' },
  height4BorderRadius2MinWidth2: { height: 4, borderRadius: 2, minWidth: 2 },
  width60: { width: 60 },
  letterSpacing05PaddingTop2: { letterSpacing: 0.5, paddingTop: 2 },
  paddingTop2: { paddingTop: 2 },
  flex1: { flex: 1 },
  letterSpacing1: { letterSpacing: 1 },
  height34JustifyContentCenter: { height: 34, justifyContent: 'center' },
  gap6: { gap: 6 },
  flexShrink1: { flexShrink: 1 },
  paddingTop6Gap4: { paddingTop: 6, gap: 4 },
  paddingTop8Gap6: { paddingTop: 8, gap: 6 },
  letterSpacing2TextTransformUppercase: { letterSpacing: 2, textTransform: 'uppercase' },
  letterSpacing7: { letterSpacing: 7 },
  textShadowRadius14: { textShadowRadius: 14 },
  paddingTop8: { paddingTop: 8 },
  height40: { height: 40 },
});
