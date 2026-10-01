/**
 * LIVE EVENTS takvimi (A-19 · `SKYol.liveEvents`) — iOS
 * `View/Main/LiveEventCalendarView.swift` (`origin/sk`, 360 satır) portu.
 *
 * Üç raf (LIVE NOW / STARTING SOON / RECENT) DAİMA basılır; boş rafın altına
 * tek satır düşer. Geri sayım sunucu `startsAt/endsAt`ten (sahte timer yok).
 * Kart → detay; sentetik "convergence" → Order Hub (`orders` yolu).
 * Koşan etkinlik yoksa: SEBEP + ilerleten tek kapı — sezon canlıysa Highway
 * Pass, değilse LFA (bir fazın yüzeyi başka fazın açık olduğunu varsaymaz).
 */
import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { sezonDili, sT } from './dil';
import { useSezonDeposu, useTakvimDeposu } from './depo';
import { CONVERGENCE, durumHapi, etkinlikGorunumu, geriSayim, katilimCipi, kosanYok, type EtkinlikRolu } from './takvim';
import type { EtkinlikOzeti, EtkinlikTakvimi } from './tipler';
import { MuhurluDurum, SezonIkon, SezonSayfasi, SezonYazi, YildizAlani, Yukleniyor, saydam, useSezonRenkleri, type SezonRenkleri } from './parcalar';

export const ETKINLIK_DETAY_ROTASI = 'SkSezonLiveEventDetail';

export const rolRengi = (rol: EtkinlikRolu, r: SezonRenkleri): string =>
  ({ vurgu: r.vurgu, altin: r.brandGold, menekse: r.menekse, mavi: r.mavi, kazanc: r.kazanc, amber: r.amber })[rol];

const EtkinlikKarti: React.FC<{ e: EtkinlikOzeti; r: SezonRenkleri; ac: (e: EtkinlikOzeti) => void }> = ({ e, r, ac }) => {
  const g = etkinlikGorunumu(e.type);
  const vurgu = rolRengi(g.rol, r);
  const hap = durumHapi(e.status);
  const hapRengi = hap.rol === 'kazanc' ? r.kazanc : hap.rol === 'amber' ? r.amber : r.soluk;
  return (
    <Pressable
      testID={`takvim-kart-${e.code}`}
      accessibilityRole="button"
      onPress={() => ac(e)}
      style={({ pressed }) => [
        s.kart,
        { backgroundColor: r.kart, borderColor: saydam(vurgu, 0.3), transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
    >
      <View style={[s.ikonDaire, { backgroundColor: saydam(vurgu, 0.14) }]}>
        <SezonIkon ad={g.ikon} boy={16} renk={vurgu} />
      </View>
      <View style={s.esnek}>
        <SezonYazi renk={r.metin} boy={12} agirlik="900" mono tekSatir style={s.harfAraligi}>
          {e.title}
        </SezonYazi>
        <SezonYazi renk={r.solukIkincil} boy={9} agirlik="700" mono>
          {geriSayim(e, sT, sezonDili())}
        </SezonYazi>
        {e.enrolled ? (
          <View style={s.satir2}>
            <SezonIkon ad="checkmark.seal.fill" boy={8} renk={vurgu} />
            <SezonYazi rol="satir" renk={vurgu}>
              {katilimCipi(e)}
            </SezonYazi>
          </View>
        ) : null}
      </View>
      <View style={[s.hap, { backgroundColor: saydam(hapRengi, 0.12), borderColor: saydam(hapRengi, 0.35) }]}>
        <SezonYazi rol="satir" renk={hapRengi}>
          {hap.metin}
        </SezonYazi>
      </View>
    </Pressable>
  );
};

const Raf: React.FC<{
  baslik: string;
  vurgu: string;
  liste: EtkinlikOzeti[];
  bosAnahtar: string;
  testID: string;
  r: SezonRenkleri;
  ac: (e: EtkinlikOzeti) => void;
}> = ({ baslik, vurgu, liste, bosAnahtar, testID, r, ac }) => (
  <View style={s.raf} testID={testID}>
    <SezonYazi rol="bolum" renk={saydam(vurgu, 0.8)} style={s.yatay16}>
      {baslik}
    </SezonYazi>
    {liste.map(e => (
      <EtkinlikKarti key={e.code} e={e} r={r} ac={ac} />
    ))}
    {liste.length === 0 ? (
      <View style={[s.bosSatir, s.yatay16]} testID={`${testID}-bos`}>
        <SezonIkon ad="calendar" boy={11} renk={saydam(r.metin, 0.45)} />
        <SezonYazi renk={saydam(r.metin, 0.45)} boy={11} tekSatir>
          {sT(bosAnahtar, '')}
        </SezonYazi>
      </View>
    ) : null}
  </View>
);

const KosanYokBlogu: React.FC<{ r: SezonRenkleri; navigation: NavigationProp<any> }> = ({ r, navigation }) => {
  // Boş durumun ilerleten aksiyonu SEZONUN GERÇEK durumuna bağlı.
  const sezonCanli = useSezonDeposu(st => st.ev?.available === true);
  return (
    <View style={s.kosanYok} testID="takvim-kosan-yok">
      <SezonIkon ad="calendar.badge.clock" boy={32} renk={saydam(r.solukIkincil, 0.5)} />
      <SezonYazi renk={r.metin} boy={14} agirlik="700" ortala>
        {sT('events.none.title', 'No event is running')}
      </SezonYazi>
      <SezonYazi renk={r.solukIkincil} boy={12} ortala style={s.yatay32}>
        {sT(sezonCanli ? 'events.none.body' : 'events.none.bodyNoSeason', '')}
      </SezonYazi>
      <Pressable
        testID="takvim-kosan-yok-kapi"
        accessibilityRole="button"
        onPress={() => {
          his('light');
          yolYurut(sezonCanli ? 'highwayPass' : 'lfa', navigation);
        }}
        style={({ pressed }) => [s.kapi, { borderColor: saydam(r.menekse, 0.35), opacity: pressed ? 0.8 : 1 }]}
      >
        <SezonYazi renk={r.menekse} boy={12} agirlik="600">
          {sT(sezonCanli ? 'events.none.cta' : 'events.none.ctaAlt', '')}
        </SezonYazi>
      </Pressable>
    </View>
  );
};

const Icerik: React.FC<{ takvim: EtkinlikTakvimi; r: SezonRenkleri; navigation: NavigationProp<any> }> = ({
  takvim,
  r,
  navigation,
}) => {
  const ac = useCallback(
    (e: EtkinlikOzeti) => {
      his('light');
      if (e.code === CONVERGENCE) yolYurut('orders', navigation);
      else (navigation.navigate as (ad: string, p?: object) => void)(ETKINLIK_DETAY_ROTASI, { code: e.code });
    },
    [navigation],
  );
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.govde} testID="takvim-icerik">
      <View style={s.baslik}>
        <YildizAlani adet={46} yukseklik={150} vurgu={r.menekse} />
        <View style={s.satir6}>
          <SezonIkon ad="calendar.badge.clock" boy={12} renk={r.menekse} />
          <SezonYazi rol="bolum" renk={r.menekse}>
            {sT('event.calendar.title', 'LIVE EVENTS')}
          </SezonYazi>
        </View>
        <SezonYazi renk={r.metin} boy={16} agirlik="700" ortala>
          {sT('event.calendar.tagline', 'Compete. Climb. Claim.')}
        </SezonYazi>
      </View>
      <Raf
        testID="takvim-raf-now"
        baslik={sT('events.cal.liveNow', 'LIVE NOW')}
        vurgu={r.kazanc}
        liste={takvim.now ?? []}
        bosAnahtar="events.cal.now.empty"
        r={r}
        ac={ac}
      />
      <Raf
        testID="takvim-raf-soon"
        baslik={sT('events.cal.startingSoon', 'STARTING SOON')}
        vurgu={r.amber}
        liste={takvim.soon ?? []}
        bosAnahtar="events.cal.soon.empty"
        r={r}
        ac={ac}
      />
      <Raf
        testID="takvim-raf-past"
        baslik={sT('events.cal.recent', 'RECENT')}
        vurgu={r.solukIkincil}
        liste={takvim.past ?? []}
        bosAnahtar="events.cal.recent.empty"
        r={r}
        ac={ac}
      />
      {kosanYok(takvim) ? <KosanYokBlogu r={r} navigation={navigation} /> : null}
    </ScrollView>
  );
};

export const EtkinlikTakvimiEkrani: React.FC = () => {
  const r = useSezonRenkleri();
  const navigation = useNavigation<NavigationProp<any>>();
  const takvim = useTakvimDeposu(st => st.takvim);
  const yukleniyor = useTakvimDeposu(st => st.yukleniyor);
  const takvimTaze = useTakvimDeposu(st => st.tazeyseGetir);
  const sezonTaze = useSezonDeposu(st => st.tazeyseGetir);
  useFocusEffect(
    useCallback(() => {
      takvimTaze();
      // Boş durumun kapısı SEZONUN gerçek durumuna bağlı — o değer okunmadan çizilmez.
      sezonTaze();
    }, [takvimTaze, sezonTaze]),
  );
  return (
    <SezonSayfasi baslik={sT('page.liveEvents', 'Live Events')} testID="sk-live-events">
      {takvim?.available ? (
        <Icerik takvim={takvim} r={r} navigation={navigation} />
      ) : yukleniyor ? (
        <Yukleniyor renk={r.menekse} />
      ) : (
        <MuhurluDurum
          testID="takvim-muhurlu"
          ikon="calendar.badge.clock"
          baslik={sT('events.sealed.title', 'Events are sealed')}
          govde={sT('events.sealed.body', '')}
        />
      )}
    </SezonSayfasi>
  );
};

const s = StyleSheet.create({
  govde: { paddingTop: 8, paddingBottom: 48, gap: 16 },
  baslik: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 6 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir2: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  raf: { gap: 8 },
  yatay16: { paddingHorizontal: 16 },
  yatay32: { paddingHorizontal: 32 },
  bosSatir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kart: {
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ikonDaire: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  esnek: { flex: 1, gap: 2 },
  harfAraligi: { letterSpacing: 0.5 },
  hap: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 99, borderWidth: 1 },
  kosanYok: { alignItems: 'center', gap: 8, paddingTop: 24 },
  kapi: { marginTop: 4, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1 },
});

export default EtkinlikTakvimiEkrani;
