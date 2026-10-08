/**
 * REWARDS (A-18; iOS `View/Main/Profile/ProfileSubViews/RewardsView.swift`).
 *
 * Aktif kampanyalar: `/rewards/campaigns/active` (oyuncu ucu; admin listesi
 * oyuncuya 403). Boş durumun kapısı SEASON'a göre dallanır: sezon canlıysa
 * Highway Pass, değilse her koşulda canlı olan LFA (boş ekrandan BAŞKA boş
 * ekrana göndermez). CTA yön gösterir, ödülün varlığını iddia etmez.
 *
 * Tutar ASLA kısaltılmaz ve sanal $ yazılır (h.34: 100 P1X = 1 $, ad görünmez;
 * KARAR 52): alan adı `…Usd` olsa da değer sunucunun P1X'idir (Server
 * `reward.campaign.service` görev `rewardUsd` toplamı = günlük P1X × gün).
 * ZERO LAW: "0d" süre çipi yok; katılımcı "0/500" değil "TO 500".
 *
 * ⚠ Bilerek iOS'tan ayrılan tek yer (DURUM): iOS okuma HATASINDA da "No Active
 *   Rewards" boş durumunu + hata satırını birlikte çizer — "ekran çalışmıyor"
 *   ile "bugün kampanya yok" aynı şekle girer (iOS'un kendi `RewardService`
 *   notundaki kusur sınıfı). Burada hata varken boş durum İDDİASI çizilmez;
 *   iOS'un hata satırı aynen durur.
 */
import React, { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema } from '../../tema';
import { yolYurut } from '../../kabuk/yol';
import { yolAdi } from '../../kabuk/sozlesme';
import { skT } from '../../kabuk/dil';
import { t } from './dil';
import { IlerlemeIkon } from './ikon';
import { kampanyaGlifi, katilimMetni } from './kurallar';
import { p1xMetni, seciliParaDili } from '../../para/sanalDolar';
import { useOdulDurumu, useSezonDurumu } from './durum';
import type { OdulKampanyasi } from './tipler';
import { Bas, EkranKabugu, HoloCerceve, YildizZemin, Yazi, alfa, hex, inter, mono } from './ortak';

export const odulMetni = (k: OdulKampanyasi): string =>
  k.totalPotentialRewardUsd === undefined ? '-' : p1xMetni(k.totalPotentialRewardUsd, seciliParaDili());

export const OdullerEkrani: React.FC<{ gomulu?: boolean }> = ({ gomulu }) => {
  const tema = useTema();
  const kampanyalar = useOdulDurumu(s => s.kampanyalar);
  const yukleniyor = useOdulDurumu(s => s.yukleniyor);
  const hata = useOdulDurumu(s => s.hata);
  const oku = useOdulDurumu(s => s.oku);
  const sezonOku = useSezonDurumu(s => s.bayatsaOku);
  const ad = yolAdi('rewards');
  const mor = hex(tema, 'menekse');

  useFocusEffect(
    useCallback(() => {
      oku();
      // Boş durumun kapısı SEASON'ın canlı olup olmadığını bilmek zorunda.
      sezonOku();
    }, [oku, sezonOku]),
  );

  return (
    <EkranKabugu testID="oduller" baslik={ad ? skT(ad.dilAnahtari, ad.ad) : t('page.rewards')} gomulu={gomulu} yenile={oku} yenileniyor={yukleniyor && kampanyalar.length > 0}>
      <View>
        <YildizZemin sayi={50} yukseklik={180} vurgu={mor} />
        <View style={stiller.govde}>
          <View style={[stiller.satir, stiller.justifyContentCenterPaddingTop12Gap6]}>
            <IlerlemeIkon ad="gift.fill" boy={13} renk={mor} />
            <Yazi rol="bolum" renk={mor}>{t('rewards.title')}</Yazi>
          </View>
          <Text style={[inter(20, 'bold'), stiller.textAlignCenter, { color: hex(tema, 'metin') }]}>{t('rewards.active')}</Text>
          {yukleniyor && kampanyalar.length === 0 ? (
            <ActivityIndicator testID="oduller-yukleniyor" color={hex(tema, 'vurgu')} style={stiller.marginTop40} />
          ) : kampanyalar.length > 0 ? (
            <View style={stiller.gap12} testID="oduller-liste">
              {kampanyalar.map(k => (
                <KampanyaKarti key={k.id} k={k} />
              ))}
            </View>
          ) : hata ? null : (
            <BosDurum />
          )}
          {hata ? (
            <Text testID="oduller-hata" style={[inter(13, 'medium'), stiller.paddingHorizontal16, { color: hex(tema, 'zarar') }]}>
              {hata}
            </Text>
          ) : null}
          <View style={stiller.height32} />
        </View>
      </View>
    </EkranKabugu>
  );
};

const BosDurum: React.FC = () => {
  const tema = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const sezonCanli = useSezonDurumu(s => s.acik === true);
  return (
    <View testID="oduller-bos" style={stiller.alignItemsCenterGap12PaddingTop40}>
      <IlerlemeIkon ad="gift" boy={40} renk={tema.renk.solukIkincil} />
      <Text style={[inter(16, 'bold'), { color: hex(tema, 'metin') }]}>{t('rewards.empty.title')}</Text>
      <Text style={[inter(13, 'regular'), stiller.textAlignCenterPaddingHorizontal32, { color: alfa(hex(tema, 'metin'), 0.6) }]}>
        {t('rewards.empty.body')}
      </Text>
      <Bas
        testID={sezonCanli ? 'oduller-kapi-sezon' : 'oduller-kapi-lfa'}
        hisTuru="secim"
        onPress={() => yolYurut(sezonCanli ? 'highwayPass' : 'lfaPlay', navigation)}
        style={[stiller.kapi, { backgroundColor: hex(tema, 'vurgu') }]}
      >
        <IlerlemeIkon ad={sezonCanli ? 'flag.checkered' : 'scope'} boy={13} renk={tema.renk.vurguUstu} />
        <Text style={[inter(13, 'black'), { color: tema.renk.vurguUstu }]}>
          {sezonCanli ? t('rewards.empty.cta') : t('empty.cta.openLFA')}
        </Text>
      </Bas>
    </View>
  );
};

const KampanyaKarti: React.FC<{ k: OdulKampanyasi }> = ({ k }) => {
  const tema = useTema();
  const metin = hex(tema, 'metin');
  const mor = hex(tema, 'menekse');
  const katilim = katilimMetni(k.maxParticipants, k.currentParticipants);
  return (
    <HoloCerceve testID={`kampanya-${k.id}`} vurgu={k.isActive ? mor : hex(tema, 'vurgu')} etiket={k.isActive ? 'OP' : undefined} style={stiller.kart}>
      <View style={stiller.satir}>
        <View style={[stiller.daire, { borderColor: alfa(k.isActive ? mor : hex(tema, 'soluk'), 0.45) }]}>
          <IlerlemeIkon ad={kampanyaGlifi(k.type)} boy={14} renk={k.isActive ? mor : alfa(metin, 0.3)} />
        </View>
        <View style={stiller.flex1Gap2}>
          <Text style={[mono(8, '900'), stiller.letterSpacing2, { color: k.isActive ? mor : alfa(metin, 0.4) }]}>
            {t(k.isActive ? 'rewards.campaign.active' : 'rewards.campaign.ended')}
          </Text>
          <Text style={[inter(14, 'bold'), { color: metin }]}>{k.name}</Text>
        </View>
      </View>
      {k.description ? (
        <Text numberOfLines={2} style={[inter(12, 'regular'), { color: alfa(metin, 0.65) }]}>
          {k.description}
        </Text>
      ) : null}
      <View style={[stiller.satir, stiller.justifyContentSpacebetweenPaddingTop2]}>
        {k.durationDays !== undefined && k.durationDays > 0 ? <Bilgi etiket={t('rewards.info.duration')} deger={t('rewards.info.days', k.durationDays)} /> : <View />}
        <Bilgi etiket={t('rewards.info.reward')} deger={odulMetni(k)} degerTestID={`kampanya-${k.id}-odul`} />
        {katilim ? <Bilgi etiket={t('rewards.info.players')} deger={katilim} degerTestID={`kampanya-${k.id}-katilim`} /> : null}
      </View>
    </HoloCerceve>
  );
};

const Bilgi: React.FC<{ etiket: string; deger: string; degerTestID?: string }> = ({ etiket, deger, degerTestID }) => {
  const tema = useTema();
  return (
    <View style={stiller.alignItemsCenterGap2}>
      <Yazi rol="satir" renk={tema.renk.soluk}>{etiket}</Yazi>
      <Text testID={degerTestID} style={[mono(13, '900'), { color: hex(tema, 'metin') }]}>{deger}</Text>
    </View>
  );
};

const stiller = StyleSheet.create({
  govde: { paddingHorizontal: 16, gap: 16 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kart: { padding: 12, gap: 8 },
  daire: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  kapi: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 999, marginTop: 8 },
  alignItemsCenterGap2: { alignItems: 'center', gap: 2 },
  justifyContentSpacebetweenPaddingTop2: { justifyContent: 'space-between', paddingTop: 2 },
  letterSpacing2: { letterSpacing: 2 },
  flex1Gap2: { flex: 1, gap: 2 },
  textAlignCenterPaddingHorizontal32: { textAlign: 'center', paddingHorizontal: 32 },
  alignItemsCenterGap12PaddingTop40: { alignItems: 'center', gap: 12, paddingTop: 40 },
  height32: { height: 32 },
  paddingHorizontal16: { paddingHorizontal: 16 },
  gap12: { gap: 12 },
  marginTop40: { marginTop: 40 },
  textAlignCenter: { textAlign: 'center' },
  justifyContentCenterPaddingTop12Gap6: { justifyContent: 'center', paddingTop: 12, gap: 6 },
});
