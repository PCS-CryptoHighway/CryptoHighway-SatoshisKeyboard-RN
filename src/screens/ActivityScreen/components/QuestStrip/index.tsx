/**
 * DAILY QUESTS şeridi — iOS 9c31896f `QuestStripView` aynası (kuyruk a8; KARAR 60 a · 61 · 65 c).
 *
 * Üç hâl, iOS'la aynı kapı:
 *   · sunucu görevleri AÇMADI ya da henüz okunmadı → SIFIR İZ (`null`; dark-launch)
 *   · açık ama bugün pano boş → eyebrow + ZERO LAW sözü + tek sebep satırı + sayaç
 *   · açık, görev var → eyebrow + sayaç (n/N ya da NOT YET; hepsi alındıysa
 *     ✓ CLEARED + sayaç) + satırlar (+ KARAR 53 ödül duvarı)
 *
 * Satır sağı (iOS `questRowTrailing`): az önce alındı → `✓ +Ng` (1,6 sn) · alındı →
 * DONE · tamam ama bu hesap toplayamaz → soluk `+Ng` + uyarı (duvar listenin altında) ·
 * tamam → CLAIM (sunucuya) · değilse soluk `+Ng` + GO (yalnız bilinen üç metric).
 *
 * Veri YALNIZ `useQuestDurumu` (→ `/quests/home` · `/quests/claim`); örnek görev,
 * yedek liste, "0/3" yok. Classic'te ve SK'de aynı bileşen: renkler rol (`r(...)`).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle } from 'react-native-svg';
import { useRenk, type RenkFn } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { aileStili } from '../../../../sk/tema/platform';
import { SifirYasasi } from '../../../../sk/sifir/sifir';
import { tamSayiMetni, seciliParaDili } from '../../../../sk/sayi/sayi';
import { DayClock, kadans } from '../../../../sk/ekranlar/ilerleme/kurallar';
// TalkBack sözü iOS `AppLocale.t("a11y.*")` tablosundan (iOS Blok 132; TR sayı eki bu kapıdan).
import { t as ilerlemeT } from '../../../../sk/ekranlar/ilerleme/dil';
import { tT } from '../../../../sk/terminal/dil';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import { SkHesapBaglaSheet } from '../../../../sk/hesap/SkHesapBaglaSheet';
import { SezonIkon, saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { Icon } from '../../../../components/Icon';
import { horizontalScale, moderateScale, verticalScale } from '../../../../utils/metrics';
import { baglamaGerekli, gorevlerAcik, useQuestDurumu } from '../../../../store/questStore';
import type { QuestEntry, QuestHome } from '../../../../services/quest/quest.service';
import { sayiEkiDuzelt } from '../../../../sk/sayi/turkceSayiEki';

/**
 * 🎯 GÖREV = IŞINLANMA TUŞU (iOS `hedef(_:)`). Sunucunun metric kümesi ÜÇ değer
 * (`seed-quests.ts`); bilinmeyen metric → tuş ÇİZİLMEZ (uydurma varış yasak).
 */
export const GO_HEDEFI: Readonly<Record<string, 'lfaPlay' | 'trade'>> = {
  OMEGATSU_COMPLETE: 'lfaPlay',
  LFA_DROP: 'lfaPlay',
  TRADE_COMPLETE: 'trade',
};

const altin = (n: number) => `+${tamSayiMetni(n, seciliParaDili())}g`;

/** ⏱ KADANS SATIRI — "sıradaki ne zaman" (iOS `kadansSatiri`; tik bu yaprakta yaşar). */
const KadansSatiri: React.FC<{ r: RenkFn }> = ({ r }) => {
  const { t } = useTranslation();
  const [simdi, setSimdi] = useState(() => new Date());
  useEffect(() => {
    const z = setTimeout(() => setSimdi(new Date()), kadans(DayClock.timeUntilReset(simdi)) * 1000);
    return () => clearTimeout(z);
  }, [simdi]);
  const sonSaat = DayClock.isFinalHour(simdi);
  // Son saatte amber — sahte aciliyet değil, takvimin kendisi.
  const renk = sonSaat ? r('amber', K.lfaAmber) : r('metin', K.white);
  const opak = sonSaat ? 0.8 : 0.35;
  return (
    <View testID="quest-kadans" style={[s.kadans, { opacity: opak }]}>
      <Icon name="clock-wise" size={7} color={renk} />
      <Text style={[s.kadansYazi, { color: renk }]}>{t('quest.strip.next.label')}</Text>
      <Text testID="quest-kadans-sure" style={[s.kadansYazi, { color: renk }]}>{DayClock.countdownText(simdi)}</Text>
    </View>
  );
};

/** iOS `SKOdulDuvari(kaynak: "quests")` — tek metin Server aynasından (`sk.terminal.hata.hesapBagla`). */
const OdulDuvari: React.FC<{ r: RenkFn }> = ({ r }) => {
  const ac = useQuestDurumu(d => d.hesapBaglaAc);
  const amber = r('amber', K.lfaAmber);
  return (
    <Pressable
      testID="sk-odul-duvari-quests"
      accessibilityRole="button"
      onPress={() => {
        // iOS `SKOdulDuvari`: `hapticFeedback()` = `.light`.
        fx.his('light');
        ac();
      }}
      // iOS `SKOdulDuvari`: `ScaleButtonStyle` (0.95) · çerçeve amber %60 · ikon · tek metin · ›.
      style={({ pressed }) => [s.duvar, { borderColor: saydam(amber, 0.6), transform: [{ scale: pressed ? 0.95 : 1 }] }]}
    >
      <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={14} renk={amber} />
      <Text style={[s.duvarYazi, { color: amber }]}>{tT('sk.terminal.hata.hesapBagla')}</Text>
      <SezonIkon ad="chevron.right" boy={10} renk={amber} />
    </Pressable>
  );
};

const Halka: React.FC<{ q: QuestEntry; accent: string; r: RenkFn }> = ({ q, accent, r }) => {
  const boy = moderateScale(28);
  const yaricap = (boy - 2) / 2;
  const cevre = 2 * Math.PI * yaricap;
  const oran = q.target > 0 ? Math.min(q.progress / q.target, 1) : 0;
  const dil = seciliParaDili();
  return (
    <View style={[s.halka, { width: boy, height: boy }]}>
      <Svg width={boy} height={boy} style={StyleSheet.absoluteFill}>
        <Circle cx={boy / 2} cy={boy / 2} r={yaricap} stroke={accent} strokeOpacity={0.2} strokeWidth={2} fill="none" />
        <Circle
          testID="quest-halka-yay"
          cx={boy / 2}
          cy={boy / 2}
          r={yaricap}
          stroke={accent}
          strokeOpacity={0.8}
          strokeWidth={2}
          fill="none"
          strokeDasharray={`${cevre} ${cevre}`}
          strokeDashoffset={cevre * (1 - oran)}
          transform={`rotate(-90 ${boy / 2} ${boy / 2})`}
        />
      </Svg>
      {q.claimed ? (
        <Icon name="check" size={9} color={r('soluk', K.textMutedDark2)} />
      ) : (
        // ZERO LAW — halkaya kelime sığmaz; ileri bakan "TO 5" hedefi korur, sıfır glifi basmaz.
        <Text
          testID={`quest-halka-${q.code}`}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[s.halkaYazi, s.o70, { color: r('metin', K.white) }]}
          accessibilityLabel={q.progress > 0 ? ilerlemeT('a11y.target.of', q.progress, q.target) : ilerlemeT('a11y.target.zero', q.target)}
        >
          {q.progress > 0 ? `${tamSayiMetni(q.progress, dil)}/${tamSayiMetni(q.target, dil)}` : SifirYasasi.toTarget(q.target)}
        </Text>
      )}
    </View>
  );
};

const SatirSagi: React.FC<{ q: QuestEntry; home: QuestHome; r: RenkFn }> = ({ q, home, r }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const justClaimedCode = useQuestDurumu(d => d.justClaimedCode);
  const claimingCode = useQuestDurumu(d => d.claimingCode);
  const claim = useQuestDurumu(d => d.claim);
  const gold = r('kimlik', K.lfaGold);

  if (justClaimedCode === q.code) {
    // Satır-içi kutlama (iOS GoldTierRow morph dili).
    return (
      <View testID={`quest-kutlama-${q.code}`} style={s.yanyana}>
        <Icon name="check-badge" size={12} color={gold} />
        <Text style={[s.mono10, { color: r('altinMetin', K.lfaGold) }]}>{altin(q.rewardGold)}</Text>
      </View>
    );
  }
  if (q.claimed) {
    return <Text testID={`quest-bitti-${q.code}`} style={[s.satirYazi, s.o30, { color: r('metin', K.white) }]}>{t('etiket.done')}</Text>;
  }
  if (q.completed && baglamaGerekli(home)) {
    // KARAR 53 (d): reddedilecek CLAIM çizilmez; ödül ALTINLA basılmaz (henüz alınamıyor).
    return (
      <View testID={`quest-duvar-${q.code}`} style={s.yanyana}>
        <Text style={[s.satirYazi, { color: r('solukIkincil', K.white40) }]}>{altin(q.rewardGold)}</Text>
        <Icon name="warning" size={12} color={r('amber', K.lfaAmber)} />
      </View>
    );
  }
  if (q.completed) {
    const bekliyor = claimingCode === q.code;
    return (
      <Pressable
        testID={`quest-claim-${q.code}`}
        accessibilityRole="button"
        disabled={claimingCode !== undefined}
        onPress={() => {
          // iOS `hapticFeedback()` = `.light` (varsayılan stil).
          fx.his('light');
          claim(q.code).catch(() => undefined);
        }}
        style={({ pressed }) => [s.claim, { backgroundColor: gold, transform: [{ scale: pressed ? 0.96 : 1 }] }]}
      >
        {bekliyor ? (
          <ActivityIndicator testID={`quest-claim-bekliyor-${q.code}`} size="small" color={r('kimlik', K.black)} style={s.bekleme} />
        ) : (
          <Text style={[s.satirYazi, { color: r('kimlik', K.black) }]}>
            {sayiEkiDuzelt(t('quest.claimGold'), [q.rewardGold], seciliParaDili()).replace('%d', tamSayiMetni(q.rewardGold, seciliParaDili()))}
          </Text>
        )}
      </Pressable>
    );
  }
  // Ödül etiketi EKSİLMEZ: NE (+Ng) ve NEREDE (GO) birlikte; etiket tek kaynak.
  const hedef = GO_HEDEFI[q.metric];
  const cyan = r('vurgu', K.cyan);
  return (
    <View style={[s.yanyana, { gap: horizontalScale(6) }]}>
      <Text style={[s.mono9, s.o50, { color: gold }]}>{altin(q.rewardGold)}</Text>
      {hedef ? (
        <Pressable
          testID={`quest-go-${q.code}`}
          accessibilityRole="button"
          onPress={() => {
            // iOS `SFXManager.playEnhanced(.select, haptic: .selectionChange)` (A-5).
            fx.eylem('select', 'secim');
            yolYurut(hedef, navigation as never);
          }}
          style={({ pressed }) => [s.go, { borderColor: r('vurgu', K.cyan40, 0.35), transform: [{ scale: pressed ? 0.96 : 1 }] }]}
        >
          <Text style={[s.eylem, { color: cyan }]}>{t('quest.go')}</Text>
          <Icon name="right" size={7} color={cyan} />
        </Pressable>
      ) : null}
    </View>
  );
};

const Satir: React.FC<{ q: QuestEntry; home: QuestHome; r: RenkFn }> = ({ q, home, r }) => {
  const toplanabilir = q.completed && !q.claimed && !baglamaGerekli(home);
  const gold = r('kimlik', K.lfaGold);
  const accent = q.claimed ? r('soluk', K.textMutedDark2) : q.completed ? gold : r('vurgu', K.cyan);
  const kenar = q.claimed
    ? r('cizgi', K.white10)
    : toplanabilir
      ? r('kimlik', K.aFFD700_30)
      : q.completed
        ? r('kimlik', K.aFFD700_15)
        : r('vurgu', K.cyan20, 0.15);
  return (
    <View
      testID={`quest-satir-${q.code}`}
      style={[
        s.satir,
        { backgroundColor: r('kart', K.aFFFFFF_05), borderColor: kenar },
        // "Ödülün hazır" çekimi — STATİK altın glow (repeatForever yok).
        toplanabilir ? [s.parilti, { shadowColor: gold }] : null,
      ]}
    >
      <Halka q={q} accent={accent} r={r} />
      <View style={s.metinler}>
        <Text style={[s.baslik, q.claimed ? s.o40 : null, { color: r('metin', K.white) }]}>{q.title}</Text>
        {q.line ? (
          <Text numberOfLines={1} style={[s.satirAlt, s.o45, { color: r('metin', K.white) }]}>{q.line}</Text>
        ) : null}
      </View>
      <SatirSagi q={q} home={home} r={r} />
    </View>
  );
};

const QuestStrip: React.FC = () => {
  const r = useRenk();
  const { t } = useTranslation();
  const home = useQuestDurumu(d => d.home);
  const fetchIfStale = useQuestDurumu(d => d.fetchIfStale);
  const hesapBaglaAcik = useQuestDurumu(d => d.hesapBaglaAcik);
  const hesapBaglaKapat = useQuestDurumu(d => d.hesapBaglaKapat);
  const fetch = useQuestDurumu(d => d.fetch);

  // iOS: üç dalda da `.onAppear { vm.fetchIfStale() }`.
  useEffect(() => {
    fetchIfStale();
  }, [fetchIfStale]);

  // DARK-LAUNCH sözleşmesi AYNEN: kapalı ya da okunmamışken SIFIR iz.
  if (!gorevlerAcik(home)) return null;
  const h = home as QuestHome;
  const quests = h.quests ?? [];
  const soluk = r('metin', K.white);
  const sheet = (
    <SkHesapBaglaSheet
      acik={hesapBaglaAcik}
      kapat={hesapBaglaKapat}
      baglandi={() => {
        hesapBaglaKapat();
        fetch().catch(() => undefined);
      }}
    />
  );

  if (quests.length === 0) {
    // Sistem AÇIK ama bugün pano BOŞ — dark-launch ile aynı görünüm olamaz.
    return (
      <View testID="quest-serit-bos" style={s.bosKap}>
        <View style={s.ust}>
          <Text style={[s.eyebrow, s.o55, { color: soluk }]}>{t('activity.quest.dailyOps')}</Text>
          <Text testID="quest-sayac" style={[s.mono9, s.o40, { color: soluk }]}>{SifirYasasi.notYet}</Text>
        </View>
        <Text style={[s.bosGovde, s.o45, { color: soluk }]}>{t('quest.strip.empty.body')}</Text>
        <KadansSatiri r={r} />
        {sheet}
      </View>
    );
  }

  const hepsiAlindi = quests.every(q => q.claimed);
  const claimedCount = quests.filter(q => q.claimed).length;
  const dil = seciliParaDili();
  return (
    <View testID="quest-serit" style={s.kap}>
      <View style={s.ust}>
        <Text style={[s.eyebrow, s.o55, { color: soluk }]}>{t('activity.quest.dailyOps')}</Text>
        {hepsiAlindi ? (
          // Board temiz — sessiz gurur mührü (kazanılmış → altın) + sıradaki pano ne zaman.
          <View style={s.temiz}>
            <Text testID="quest-temiz" style={[s.satirYazi, s.o90, { color: r('altinMetin', K.lfaGold) }]}>
              {t('activity.quest.cleared')}
            </Text>
            <KadansSatiri r={r} />
          </View>
        ) : (
          // ZERO LAW — hiç alınmamışsa rakam değil söz.
          <Text
            testID="quest-sayac"
            style={[s.mono9, s.o40, { color: soluk }]}
            accessibilityLabel={
              claimedCount > 0 ? ilerlemeT('a11y.quests.claimed', claimedCount, quests.length) : ilerlemeT('a11y.quests.zero')
            }
          >
            {claimedCount > 0 ? `${tamSayiMetni(claimedCount, dil)}/${tamSayiMetni(quests.length, dil)}` : SifirYasasi.notYet}
          </Text>
        )}
      </View>
      <View style={s.liste}>
        {quests.map(q => (
          <Satir key={q.code} q={q} home={h} r={r} />
        ))}
        {/* KARAR 53 (d/e): bu hesap toplayamaz — şart emekten ÖNCE, tek satır; ilerleme yine akar. */}
        {baglamaGerekli(h) && !hepsiAlindi ? <OdulDuvari r={r} /> : null}
      </View>
      {sheet}
    </View>
  );
};

const mono = (punto: number) => ({ ...aileStili('sfMono', 700), fontSize: moderateScale(punto) });

const s = StyleSheet.create({
  halka: { alignItems: 'center', justifyContent: 'center' },
  parilti: { shadowOpacity: 0.6, shadowRadius: moderateScale(7), elevation: 4 },
  o30: { opacity: 0.3 },
  o40: { opacity: 0.4 },
  o45: { opacity: 0.45 },
  o50: { opacity: 0.5 },
  o55: { opacity: 0.55 },
  o70: { opacity: 0.7 },
  o90: { opacity: 0.9 },
  // Alt boşluk İÇERİDE: kapalıyken şerit null → Activity'de boşluk da kalmaz (sıfır iz).
  kap: { gap: verticalScale(8), marginBottom: verticalScale(12) },
  bosKap: { gap: verticalScale(4), paddingHorizontal: horizontalScale(16), marginBottom: verticalScale(12) },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: horizontalScale(6), paddingHorizontal: horizontalScale(16) },
  eyebrow: { ...mono(10), letterSpacing: 1.5 },
  temiz: { alignItems: 'flex-end' },
  mono9: mono(9),
  mono10: { ...aileStili('sfMono', 900), fontSize: moderateScale(10) },
  kadans: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(4) },
  kadansYazi: { ...mono(7), letterSpacing: 1 },
  bosGovde: { fontFamily: 'Inter-Medium', fontSize: moderateScale(11) },
  liste: { gap: verticalScale(6), paddingHorizontal: horizontalScale(16) },
  satir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(12),
    borderWidth: 1,
  },
  metinler: { flex: 1 },
  baslik: { ...mono(11), letterSpacing: 0.5 },
  satirAlt: { fontFamily: 'Inter-Medium', fontSize: moderateScale(10) },
  satirYazi: { ...mono(10), letterSpacing: 0.5 },
  halkaYazi: { ...aileStili('sfMono', 900), fontSize: moderateScale(7) },
  yanyana: { flexDirection: 'row', alignItems: 'center', gap: horizontalScale(4) },
  claim: { paddingHorizontal: horizontalScale(8), paddingVertical: verticalScale(4), borderRadius: 999 },
  bekleme: { transform: [{ scale: 0.7 }] },
  go: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(2),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: 999,
    borderWidth: 1,
  },
  eylem: { ...mono(10), letterSpacing: 1 },
  duvar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(12),
    borderWidth: 1,
  },
  duvarYazi: { flex: 1, fontFamily: 'Inter-SemiBold', fontSize: moderateScale(11) },
});

export default QuestStrip;
