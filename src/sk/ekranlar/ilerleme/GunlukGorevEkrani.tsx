/**
 * DAILY CHALLENGE (A-18; iOS `View/Main/DailyChallenge/DailyChallengeView.swift`).
 *
 * Her UTC günü bir modifier döner (sunucu `dayKey % 7`, herkese aynı). Veri:
 * `/daily-challenge/today` (görev + hafta + teklif) · `/status` (ilerleme,
 * claim) · `POST /claim` (eşiği sunucu doğrular, idempotent).
 *
 * Kurallar iOS'taki gibi:
 *   · çarpan rozeti ÇARPANDIR ("0.5x", KARAR 62 c), "+%50" değil; ×1 rozet basmaz; altın
 *     yalnız gerçek bonusa (>1)
 *   · hedefsiz (0) TARGET CHAIN satırı basılmaz; günün başında "NOT YET / 12"
 *   · ham modifier kimliği ekrana çıkmaz (köşe etiketi `daily.op.short`)
 *   · haftalık ray YALNIZ sunucu `upcoming` verirse; hedef/kese rayda yok
 *   · sayaç `daily.card.syncing` der ("SYNCING" · "EŞİTLENİYOR"; Blok 164b aynı rol), "—" değil; kadans kalan süreden
 *   · claim hatası düğmenin dibinde (ölü kod değil)
 *   · KARAR 53 (d/e): sunucu `rewardEligible == false` derse CLAIM çizilmez, ödül duvarı
 *     (`SkOdulDuvari kaynak="daily_challenge"`) çizilir — hedef tuttuysa CLAIM yerine,
 *     tutmadıysa hedef satırının altında (şart emekten önce); dokunuş KARAR 36 bağlama
 *     sheet'ini açar, bağlanınca durum yeniden okunur
 *
 * Android farkı (DURUM): "Take Today's Position" Pro dünyasını teklifin
 * coin'iyle açar; iOS'taki ÖN-KURULU LongShort sayfası RN `ProScreen`de yok.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTema } from '../../tema';
import { yolYurut } from '../../kabuk/yol';
import { yolAdi } from '../../kabuk/sozlesme';
import { skT } from '../../kabuk/dil';
import { PIL_ANAHTARI, PRO_COINLER, useSkDurum } from '../../kabuk/durum';
import { dunyaRotasi } from '../../kabuk/SkAltNavigator';
import { useAuthStore } from '../../../store/authStore';
import { dilKodu, t } from './dil';
import { p1xMetni, seciliParaDili } from '../../para/sanalDolar';
import { IlerlemeIkon } from './ikon';
import { ZeroLaw, carpanMetni, gosterilenAciklama, gosterilenAd, gunAdi, ilerlemeKesri, kadans, kalanSaniye, modifierGlifi, saat } from './kurallar';
import { useGunlukDurumu } from './durum';
import { gunlukBaglamaGerekli } from './tipler';
import type { GunlukDurum, GunlukGorev, GunlukModifier, PiyasaTeklifi } from './tipler';
import { SkOdulDuvari } from '../../hesap/SkOdulDuvari';
import { SkHesapBaglaSheet } from '../../hesap/SkHesapBaglaSheet';
import { Bas, Degrade, EkranKabugu, HoloCerceve, IlerlemeCubugu, YildizZemin, Yazi, alfa, hex, inter, mono } from './ortak';

const ALTIN = '#FFD700';
const KADIM = '#F97316';
const MAVI = '#60A5FA';
const ALTIN_MUREKKEP = '#020E14';

export const GunlukGorevEkrani: React.FC<{ gomulu?: boolean }> = ({ gomulu }) => {
  const tema = useTema();
  const gorev = useGunlukDurumu(s => s.gorev);
  const durum = useGunlukDurumu(s => s.durum);
  const yukleniyor = useGunlukDurumu(s => s.yukleniyor);
  const hata = useGunlukDurumu(s => s.hata);
  const gorevOku = useGunlukDurumu(s => s.gorevOku);
  const durumOku = useGunlukDurumu(s => s.durumOku);
  const hesapBaglaAcik = useGunlukDurumu(s => s.hesapBaglaAcik);
  const hesapBaglaKapat = useGunlukDurumu(s => s.hesapBaglaKapat);
  const ad = yolAdi('dailyChallenge');
  const amber = hex(tema, 'amber');
  const vurgu = hex(tema, 'vurgu');

  useFocusEffect(
    useCallback(() => {
      gorevOku();
      durumOku();
    }, [gorevOku, durumOku]),
  );
  const yenile = useCallback(() => {
    gorevOku();
    durumOku();
  }, [gorevOku, durumOku]);

  return (
    <EkranKabugu
      testID="gunluk-gorev"
      baslik={ad ? skT(ad.dilAnahtari, ad.ad) : t('page.dailyChallenge')}
      gomulu={gomulu}
      yenile={yenile}
      yenileniyor={yukleniyor && !!gorev}
    >
      <View>
        <YildizZemin sayi={70} yukseklik={220} vurgu={vurgu} />
        <View style={stiller.govde}>
          <Kahraman />
          {gorev ? (
            <>
              <ModifierKarti m={gorev.modifier} amber={amber} />
              <IlerlemeKarti durum={durum} />
              <SayacKarti gorev={gorev} />
              {gorev.upcoming && gorev.upcoming.length > 0 ? <HaftaRayi gorev={gorev} /> : null}
              <KurallarKarti />
              {gorev.marketOffer ? (
                <>
                  <PozisyonDugmesi teklif={gorev.marketOffer} />
                  <OynaBaglantisi />
                </>
              ) : (
                <OynaDugmesi />
              )}
            </>
          ) : yukleniyor ? (
            <ActivityIndicator testID="gunluk-yukleniyor" color={vurgu} style={stiller.marginTop40} />
          ) : hata ? (
            <HataKarti mesaj={hata} yeniden={gorevOku} />
          ) : null}
          <View style={stiller.height40} />
        </View>
      </View>
      <SkHesapBaglaSheet
        acik={hesapBaglaAcik}
        kapat={hesapBaglaKapat}
        baglandi={() => {
          hesapBaglaKapat();
          durumOku();
        }}
      />
    </EkranKabugu>
  );
};

// ── Kahraman ─────────────────────────────────────────────────────────────

const Kahraman: React.FC = () => {
  const tema = useTema();
  const vurgu = hex(tema, 'vurgu');
  const metin = hex(tema, 'metin');
  return (
    <View style={stiller.kahraman}>
      <View style={stiller.halka}>
        <View style={[stiller.halkaCizgi, { borderColor: alfa(vurgu, 0.45) }]} />
        <View style={[stiller.halkaIc, { backgroundColor: alfa(vurgu, 0.12) }]} />
        <IlerlemeIkon ad="calendar.badge.clock" boy={40} renk={ALTIN} />
      </View>
      <Yazi rol="bolum" renk={hex(tema, 'amber')}>{t('daily.op.title')}</Yazi>
      <Text style={[inter(20, 'bold'), { color: metin }]}>{t('daily.ch.todayModifier')}</Text>
      <Text style={[inter(12, 'medium'), stiller.textAlignCenterPaddingHorizontal24, { color: alfa(metin, 0.6) }]}>
        {t('daily.ch.subtitle')}
      </Text>
    </View>
  );
};

// ── Modifier ─────────────────────────────────────────────────────────────

const ModifierKarti: React.FC<{ m: GunlukModifier; amber: string }> = ({ m, amber }) => {
  const tema = useTema();
  const metin = hex(tema, 'metin');
  const bonus = m.bonusMultiplier > 1;
  const carpanVar = m.bonusMultiplier !== 1 && m.bonusMultiplier > 0;
  const cipRengi = bonus ? ALTIN : alfa(metin, 0.65);
  // `brandChipBackground(accent:)`: dolgu %12 · çizgi %40 (0,5). Bonus değilse aksan zaten metin %35.
  const aksanHex = bonus ? ALTIN : metin;
  const aksanAlfa = bonus ? 1 : 0.35;
  return (
    <HoloCerceve testID="gunluk-modifier" vurgu={amber} etiket={t('daily.op.short')} style={stiller.holoIc}>
      <View style={stiller.satir}>
        <View style={[stiller.daire40, { borderColor: alfa(amber, 0.4) }]}>
          <IlerlemeIkon ad={modifierGlifi(m.id)} boy={16} renk={amber} />
        </View>
        <View style={stiller.flex1Gap2}>
          <Yazi rol="satir" renk={alfa(amber, 0.7)}>MODIFIER</Yazi>
          <Text style={[inter(20, 'bold'), { color: metin }]}>{gosterilenAd(m, dilKodu())}</Text>
        </View>
        {carpanVar ? (
          <View testID="gunluk-carpan" style={[stiller.cip, { backgroundColor: alfa(aksanHex, 0.12 * aksanAlfa), borderColor: alfa(aksanHex, 0.4 * aksanAlfa) }]}>
            <Text style={[mono(13, '900'), { color: cipRengi }]}>{carpanMetni(m.bonusMultiplier, dilKodu())}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[inter(13, 'regular'), { color: alfa(metin, 0.75) }]}>{gosterilenAciklama(m, dilKodu())}</Text>
      {m.targetScore > 0 ? (
        <View testID="gunluk-hedef" style={[stiller.satir, stiller.gap6PaddingTop2]}>
          <IlerlemeIkon ad="scope" boy={11} renk={hex(tema, 'vurgu')} />
          <Yazi rol="satir" renk={tema.renk.soluk}>{t('daily.ch.targetChain')}</Yazi>
          <Text style={[mono(13, '900'), { color: metin }]}>{m.targetScore}</Text>
        </View>
      ) : null}
    </HoloCerceve>
  );
};

// ── İlerleme + claim ─────────────────────────────────────────────────────

const IlerlemeKarti: React.FC<{ durum?: GunlukDurum }> = ({ durum }) => {
  const tema = useTema();
  const vurgu = hex(tema, 'vurgu');
  const metin = hex(tema, 'metin');
  const hesapBaglaAc = useGunlukDurumu(s => s.hesapBaglaAc);
  return (
    <HoloCerceve testID="gunluk-ilerleme" vurgu={vurgu} etiket={t('daily.ch.frame.progress')} style={stiller.holoIc}>
      <View style={stiller.satir}>
        <IlerlemeIkon ad="scope" boy={14} renk={vurgu} />
        <Yazi rol="bolum" renk={vurgu} style={stiller.flex1}>{t('daily.op.progress')}</Yazi>
        {durum ? (
          <Text
            testID="gunluk-ilerleme-sayi"
            numberOfLines={1}
            accessibilityLabel={durum.currentChain > 0 ? t('a11y.chains.of', durum.currentChain, durum.targetChain) : t('a11y.chains.zero', durum.targetChain)}
            style={[mono(12, '900'), { color: metin }]}
          >
            {durum.currentChain > 0 ? `${durum.currentChain} / ${durum.targetChain}` : `${ZeroLaw.notYet} / ${durum.targetChain}`}
          </Text>
        ) : null}
      </View>
      {durum ? (
        <>
          <IlerlemeCubugu
            kesir={ilerlemeKesri(durum.currentChain, durum.targetChain)}
            renkler={durum.hasMet ? [ALTIN, KADIM] : [vurgu, MAVI]}
            yukseklik={8}
            zemin={alfa('#FFFFFF', 0.06)}
          />
          {durum.claimed ? (
            <View testID="gunluk-alindi" style={[stiller.satir, stiller.gap6PaddingTop4]}>
              <IlerlemeIkon ad="checkmark.seal.fill" boy={13} renk={vurgu} />
              <Text style={[inter(12, 'bold'), { color: vurgu }]}>{t('daily.ch.claimed', p1xMetni(durum.rewardP1x, seciliParaDili()))}</Text>
            </View>
          ) : gunlukBaglamaGerekli(durum) ? (
            <SkOdulDuvari kaynak="daily_challenge" ac={hesapBaglaAc} />
          ) : durum.hasMet ? (
            <TahsilDugmesi odul={durum.rewardP1x} />
          ) : (
            <>
              <Text testID="gunluk-hedefe-ulas" style={[inter(11, 'medium'), { color: tema.renk.soluk }]}>
                {t('daily.ch.reachTarget', durum.targetChain)}
              </Text>
              {/* KARAR 53 (d): şart emekten ÖNCE görünür. */}
              {durum.rewardEligible === false ? <SkOdulDuvari kaynak="daily_challenge" ac={hesapBaglaAc} /> : null}
            </>
          )}
        </>
      ) : (
        <Text style={[inter(11, 'medium'), { color: tema.renk.soluk }]}>{t('daily.ch.loadingProgress')}</Text>
      )}
    </HoloCerceve>
  );
};

const TahsilDugmesi: React.FC<{ odul: number }> = ({ odul }) => {
  const tema = useTema();
  const tahsilEt = useGunlukDurumu(s => s.tahsilEt);
  const ediliyor = useGunlukDurumu(s => s.tahsilEdiliyor);
  const hata = useGunlukDurumu(s => s.hata);
  const uid = useAuthStore(s => s.user?.uid);
  const qc = useQueryClient();
  return (
    <View style={stiller.gap4PaddingTop4}>
      <Bas
        testID="gunluk-tahsil"
        disabled={ediliyor}
        onPress={() => {
          tahsilEt(uid).then(s => {
            // Bakiye tazelemesi (iOS `gameActionPerformed` → cüzdan): cüzdan sorgusu bayatlar.
            if (s?.success && uid) qc.invalidateQueries({ queryKey: ['wallet', uid] });
          });
        }}
        style={stiller.tahsil}
      >
        <Degrade renkler={[ALTIN, KADIM]} kose={8} />
        {ediliyor ? (
          <ActivityIndicator color={ALTIN_MUREKKEP} />
        ) : (
          <>
            <IlerlemeIkon ad="gift.fill" boy={14} renk={ALTIN_MUREKKEP} />
            <Text style={[mono(14, '900'), stiller.letterSpacing15, { color: ALTIN_MUREKKEP }]}>{t('daily.ch.claimCta', p1xMetni(odul, seciliParaDili()))}</Text>
          </>
        )}
      </Bas>
      {hata ? (
        <View testID="gunluk-tahsil-hata" style={[stiller.satir, stiller.alignItemsFlexstartGap6]}>
          <IlerlemeIkon ad="exclamationmark.triangle.fill" boy={11} renk={hex(tema, 'zarar')} />
          <Text style={[inter(11, 'medium'), stiller.flex1, { color: hex(tema, 'zarar') }]}>{hata}</Text>
        </View>
      ) : null}
    </View>
  );
};

// ── Sayaç ────────────────────────────────────────────────────────────────

const SayacKarti: React.FC<{ gorev: GunlukGorev }> = ({ gorev }) => {
  const tema = useTema();
  const [simdi, setSimdi] = useState(() => new Date());
  const kalan = kalanSaniye(gorev.resetsAt, simdi);
  useEffect(() => {
    const z = setTimeout(() => setSimdi(new Date()), kadans(kalan) * 1000);
    return () => clearTimeout(z);
  }, [simdi, kalan]);
  const metin = hex(tema, 'metin');
  return (
    <HoloCerceve testID="gunluk-sayac" vurgu={hex(tema, 'vurgu')} etiket={t('daily.ch.frame.timer')} style={[stiller.holoIc, stiller.satir, stiller.gap12]}>
      <View style={[stiller.daire36, { borderColor: alfa(MAVI, 0.4) }]}>
        <IlerlemeIkon ad="timer" boy={16} renk={MAVI} />
      </View>
      <View style={stiller.flex1Gap2}>
        <Yazi rol="satir" renk={alfa(MAVI, 0.8)}>{t('daily.op.nextRotation')}</Yazi>
        <Text testID="gunluk-geri-sayim" numberOfLines={1} style={[mono(20, '900'), { color: metin }]}>
          {kalan === null ? t('daily.card.syncing') : saat(kalan)}
        </Text>
      </View>
      <View style={stiller.alignItemsFlexendGap2}>
        <Yazi rol="bolum" renk={MAVI}>UTC</Yazi>
        <Text style={[mono(9, '500'), { color: tema.renk.solukIkincil }]}>00:00</Text>
      </View>
    </HoloCerceve>
  );
};

// ── Haftalık ray ─────────────────────────────────────────────────────────

const HaftaRayi: React.FC<{ gorev: GunlukGorev }> = ({ gorev }) => {
  const tema = useTema();
  return (
    <HoloCerceve testID="gunluk-hafta" vurgu={hex(tema, 'vurgu')} etiket={t('daily.ch.weekRail')} style={stiller.holoIc}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={stiller.gap8PaddingHorizontal2}>
        <RayHucresi tarih={gorev.date} m={gorev.modifier} bugun />
        {(gorev.upcoming ?? []).map(g => (
          <RayHucresi key={g.date} tarih={g.date} m={g.modifier} />
        ))}
      </ScrollView>
    </HoloCerceve>
  );
};

const RayHucresi: React.FC<{ tarih: string; m: GunlukModifier; bugun?: boolean }> = ({ tarih, m, bugun }) => {
  const tema = useTema();
  const metin = hex(tema, 'metin');
  const aksan = bugun ? hex(tema, 'amber') : hex(tema, 'vurgu');
  const gun = gunAdi(tarih, dilKodu());
  const zemin = bugun ? alfa(aksan, 0.1) : 'transparent';
  const adAlfa = bugun ? 0.95 : 0.6;
  return (
    <View testID={bugun ? 'gunluk-hafta-bugun' : `gunluk-hafta-${tarih}`} style={[stiller.rayHucre, { backgroundColor: zemin }]}>
      {gun ? <Yazi rol="satir" renk={bugun ? aksan : alfa(metin, 0.5)}>{gun}</Yazi> : null}
      <View style={[stiller.daire32, { borderColor: alfa(aksan, bugun ? 0.7 : 0.3) }]}>
        <IlerlemeIkon ad={modifierGlifi(m.id)} boy={14} renk={bugun ? aksan : alfa(metin, 0.7)} />
      </View>
      <Text numberOfLines={2} style={[inter(9, bugun ? 'bold' : 'medium'), stiller.ortala, { color: alfa(metin, adAlfa) }]}>
        {gosterilenAd(m, dilKodu())}
      </Text>
    </View>
  );
};

// ── Kurallar ─────────────────────────────────────────────────────────────

const KURALLAR: ReadonlyArray<[string, string]> = [
  ['globe', 'daily.ch.rule1'],
  ['scope', 'daily.ch.rule2'],
  ['trophy.fill', 'daily.ch.rule3'],
  ['arrow.clockwise', 'daily.ch.rule4'],
];

const KurallarKarti: React.FC = () => {
  const tema = useTema();
  const vurgu = hex(tema, 'vurgu');
  const metin = hex(tema, 'metin');
  return (
    <HoloCerceve testID="gunluk-kurallar" vurgu={vurgu} etiket={t('daily.ch.rules')} style={stiller.holoIc}>
      <Yazi rol="bolum" renk={vurgu}>{t('daily.ch.protocol')}</Yazi>
      {KURALLAR.map(([glif, anahtar]) => (
        <View key={anahtar} style={stiller.satir}>
          <View style={stiller.width20AlignItemsCenter}>
            <IlerlemeIkon ad={glif} boy={13} renk={vurgu} />
          </View>
          <Text style={[inter(12, 'medium'), stiller.flex1, { color: alfa(metin, 0.75) }]}>{t(anahtar)}</Text>
        </View>
      ))}
    </HoloCerceve>
  );
};

// ── Eylemler ─────────────────────────────────────────────────────────────

const useGezinme = () => useNavigation<NavigationProp<Record<string, object | undefined>>>();

const OynaDugmesi: React.FC = () => {
  const navigation = useGezinme();
  return (
    <Bas testID="gunluk-oyna" onPress={() => yolYurut('lfaPlay', navigation)} style={stiller.buyukDugme}>
      <Degrade renkler={[hex(useTema(), 'amber'), ALTIN]} kose={12} />
      <IlerlemeIkon ad="play.fill" boy={14} renk={ALTIN_MUREKKEP} />
      <Text style={[inter(14, 'black'), stiller.letterSpacing1, { color: ALTIN_MUREKKEP }]}>{t('daily.ch.playCta')}</Text>
    </Bas>
  );
};

/**
 * Pro dünyasını teklifin coin'iyle açar (iOS: `proSelectedCoin` + Pro sekmesi).
 * iOS'taki ön-kurulu LongShort sayfası RN'de yok — oyuncu Pro'da kendisi kurar.
 */
export const teklifiProdaAc = (teklif: PiyasaTeklifi, navigation: NavigationProp<Record<string, object | undefined>>) => {
  if (PRO_COINLER.includes(teklif.coin)) {
    useSkDurum.setState(s => ({ proCoin: teklif.coin, proPiyasa: teklif.coin, rayCipi: { ...s.rayCipi, pro: undefined } }));
    AsyncStorage.setItem(PIL_ANAHTARI.pro, teklif.coin).catch(() => {});
  }
  useSkDurum.getState().dunyaSec('pro');
  (navigation.navigate as (ad: string, p?: object) => void)(dunyaRotasi('pro'), { screen: 'SkKok' });
};

const PozisyonDugmesi: React.FC<{ teklif: PiyasaTeklifi }> = ({ teklif }) => {
  const tema = useTema();
  const navigation = useGezinme();
  return (
    <Bas testID="gunluk-pozisyon" hisTuru="medium" onPress={() => teklifiProdaAc(teklif, navigation)} style={stiller.buyukDugme}>
      <Degrade renkler={[hex(tema, 'vurgu'), MAVI]} kose={12} />
      <IlerlemeIkon ad="chart.line.uptrend.xyaxis" boy={14} renk={tema.renk.vurguUstu} />
      <Text style={[inter(14, 'black'), stiller.letterSpacing1, { color: tema.renk.vurguUstu }]}>{t('daily.op.takePosition')}</Text>
    </Bas>
  );
};

const OynaBaglantisi: React.FC = () => {
  const tema = useTema();
  const navigation = useGezinme();
  const renk = alfa(hex(tema, 'amber'), 0.85);
  return (
    <Bas testID="gunluk-oyna-baglanti" onPress={() => yolYurut('lfaPlay', navigation)} style={[stiller.satir, stiller.alignSelfCenterGap6PaddingVertical8]}>
      <IlerlemeIkon ad="scope" boy={11} renk={renk} />
      <Text style={[inter(12, 'bold'), { color: renk }]}>{t('daily.op.playLfa')}</Text>
      <IlerlemeIkon ad="chevron.right" boy={10} renk={renk} />
    </Bas>
  );
};

const HataKarti: React.FC<{ mesaj: string; yeniden: () => void }> = ({ mesaj, yeniden }) => {
  const tema = useTema();
  const zarar = hex(tema, 'zarar');
  return (
    <View testID="gunluk-hata" style={stiller.alignItemsCenterGap8PaddingTop40}>
      <IlerlemeIkon ad="exclamationmark.triangle.fill" boy={24} renk={zarar} />
      <Text style={[inter(14, 'bold'), { color: hex(tema, 'metin') }]}>{t('daily.ch.loadError')}</Text>
      <Text style={[inter(11, 'medium'), stiller.textAlignCenter, { color: tema.renk.soluk }]}>{mesaj}</Text>
      <Bas testID="gunluk-yeniden" onPress={yeniden} style={[stiller.yeniden, { borderColor: hex(tema, 'vurgu') }]}>
        <Text style={[inter(13, 'bold'), { color: hex(tema, 'vurgu') }]}>{t('daily.ch.retry')}</Text>
      </Bas>
    </View>
  );
};

const stiller = StyleSheet.create({
  ortala: { textAlign: 'center' },
  govde: { paddingHorizontal: 16, paddingTop: 16, gap: 20 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kahraman: { alignItems: 'center', gap: 8, paddingTop: 16 },
  halka: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  halkaCizgi: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 1 },
  halkaIc: { position: 'absolute', width: 90, height: 90, borderRadius: 45 },
  holoIc: { padding: 12, gap: 8 },
  daire40: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  daire36: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  daire32: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 0.5 },
  tahsil: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 8, overflow: 'hidden' },
  rayHucre: { width: 64, alignItems: 'center', gap: 6, paddingVertical: 8, borderRadius: 8 },
  buyukDugme: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12, overflow: 'hidden' },
  yeniden: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  textAlignCenter: { textAlign: 'center' },
  alignItemsCenterGap8PaddingTop40: { alignItems: 'center', gap: 8, paddingTop: 40 },
  alignSelfCenterGap6PaddingVertical8: { alignSelf: 'center', gap: 6, paddingVertical: 8 },
  letterSpacing1: { letterSpacing: 1 },
  flex1: { flex: 1 },
  width20AlignItemsCenter: { width: 20, alignItems: 'center' },
  gap8PaddingHorizontal2: { gap: 8, paddingHorizontal: 2 },
  alignItemsFlexendGap2: { alignItems: 'flex-end', gap: 2 },
  flex1Gap2: { flex: 1, gap: 2 },
  gap12: { gap: 12 },
  alignItemsFlexstartGap6: { alignItems: 'flex-start', gap: 6 },
  letterSpacing15: { letterSpacing: 1.5 },
  gap4PaddingTop4: { gap: 4, paddingTop: 4 },
  gap6PaddingTop4: { gap: 6, paddingTop: 4 },
  gap6PaddingTop2: { gap: 6, paddingTop: 2 },
  textAlignCenterPaddingHorizontal24: { textAlign: 'center', paddingHorizontal: 24 },
  height40: { height: 40 },
  marginTop40: { marginTop: 40 },
});
