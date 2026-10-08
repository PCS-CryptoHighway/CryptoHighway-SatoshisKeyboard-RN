/**
 * LIVE EVENT detayı (A-19) — iOS `View/Main/LiveEventDetailView.swift`
 * (`origin/sk`, 649 satır) portu.
 *
 * Ödül tablosu TAM görünür (sıra → Gold). Skor sunucunun; kayıt opt-in, kayıttan
 * SONRAKİ oyun sayılır. Bitmiş etkinlikte kayıtlı oyuncuya son sıra + mühürlenen
 * Gold (ödül aralığından türetilir; eşleşme yoksa yalnız sıra). Sıralama WS'ten
 * canlı akar; yenile düğmesi REST'ten çeker.
 */
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { his } from '../../kabuk/his';
import { sT, sezonDili } from './dil';
import { kalanSaniye, kesin, kelimeMi, kisaSayi, ledger, ZERO_LAW, zeroSira } from './bicim';
import { useEtkinlikDetayi } from './detay';
import { cuzdaniTazele } from './depo';
import { etkinlikGorunumu } from './takvim';
import { rolRengi } from './EtkinlikTakvimiEkrani';
import { PaketRafi } from './PaketRafi';
import type { EtkinlikDetayi, EtkinlikSiraSatiri, EtkinlikSiralamasi } from './tipler';
import { GradyanDugme, SezonIkon, SezonSayfasi, SezonYazi, YildizAlani, Yukleniyor, saydam, useSezonRenkleri, type SezonRenkleri } from './parcalar';

const SAYDAM = 'transparent';

/** iOS `headerTiming` — iOS'ta da EN sabit metinler (çevrilmemiş; birebir). */
export const baslikZamani = (d: Pick<EtkinlikDetayi, 'status' | 'startsAt' | 'endsAt'>, simdi: number = Date.now()): string => {
  const hedef = d.status === 'SCHEDULED' ? d.startsAt : d.endsAt;
  const sn = kalanSaniye(hedef, simdi);
  if (sn === null) return '';
  // SETTLING dürüstlüğü: süre bitti + hâlâ ACTIVE → skorlar mühürleniyor.
  if (sn <= 0) return d.status === 'ACTIVE' ? 'Settling…' : 'Ended';
  return (d.status === 'SCHEDULED' ? 'Starts in ' : 'Ends in ') + ledger(sn);
};

/** Son sonuç satırı: Gold, sıranın düştüğü ödül aralığından; yoksa yalnız sıra (uydurma ödül yok). */
export const sonucSatiri = (d: Pick<EtkinlikDetayi, 'rewardConfig'>, sira: number): string => {
  const altin = d.rewardConfig.find(k => sira >= k.rankStart && sira <= k.rankEnd)?.gold ?? 0;
  return altin > 0
    ? sT('event.final.settled', 'FINAL — RANK #%1$d · +%2$@ GOLD SETTLED', sira, kesin(altin, sezonDili()))
    : sT('event.final', 'FINAL — RANK #%d', sira);
};

const Durus: React.FC<{ d: EtkinlikDetayi; vurgu: string; r: SezonRenkleri }> = ({ d, vurgu, r }) => {
  const siraMetni = zeroSira(d.rank);
  return (
    <View style={[s.durus, { backgroundColor: saydam(vurgu, 0.1), borderColor: saydam(vurgu, 0.35) }]} testID="detay-durus">
      <View>
        <SezonYazi rol="satir" renk={r.solukIkincil}>
          {sT('event.detail.yourRank', 'YOUR RANK')}
        </SezonYazi>
        <SezonYazi renk={vurgu} boy={kelimeMi(siraMetni) ? 13 : 20} agirlik="900" mono tekSatir testID="detay-durus-sira"
          accessibilityLabel={d.rank && d.rank > 0 ? sT('a11y.rank.has', 'Rank %d', d.rank) : sT('a11y.rank.zero', 'No rank yet, unsealed')}>
          {siraMetni}
        </SezonYazi>
      </View>
      <View style={s.sag}>
        <SezonYazi rol="satir" renk={r.solukIkincil}>
          {sT('event.detail.yourScore', 'YOUR SCORE')}
        </SezonYazi>
        <SezonYazi
          renk={r.metin}
          boy={d.score > 0 ? 20 : 13}
          agirlik="900"
          mono
          tekSatir
          testID="detay-durus-skor"
          accessibilityLabel={
            d.score > 0
              ? sT('a11y.count.has', '%1$d %2$@', d.score, sT('event.score', 'score'))
              : sT('a11y.count.zero', 'No %@ yet, not started', sT('event.score', 'score'))
          }
        >
          {d.score > 0 ? kisaSayi(d.score, sezonDili()) : ZERO_LAW.henuz}
        </SezonYazi>
      </View>
    </View>
  );
};

const OdulTablosu: React.FC<{ d: EtkinlikDetayi; vurgu: string; r: SezonRenkleri }> = ({ d, vurgu, r }) => (
  <View style={s.bolum} testID="detay-oduller">
    <SezonYazi rol="bolum" renk={saydam(vurgu, 0.8)} style={s.yatay16}>
      REWARDS
    </SezonYazi>
    <View style={s.liste6}>
      {d.rewardConfig.map(k => (
        <View key={`${k.rankStart}-${k.rankEnd}`} style={[s.odulSatiri, { backgroundColor: r.kart }]}>
          <SezonYazi renk={r.metin} boy={11} agirlik="700" mono>
            {k.rankStart === k.rankEnd
              ? sT('event.rank.one', 'Rank %d', k.rankStart)
              : sT('event.rank.range', 'Rank %1$d–%2$d', k.rankStart, k.rankEnd)}
          </SezonYazi>
          {k.gold !== undefined && k.gold > 0 ? (
            <SezonYazi renk={r.altinMetin} boy={11} agirlik="900" mono>
              {`+${kesin(k.gold, sezonDili())} Gold`}
            </SezonYazi>
          ) : null}
        </View>
      ))}
    </View>
  </View>
);

const SiraSatiri: React.FC<{ e: EtkinlikSiraSatiri; vurgu: string; r: SezonRenkleri }> = ({ e, vurgu, r }) => {
  const zemin = e.isMe ? saydam(vurgu, 0.12) : r.kart;
  const kenar = e.isMe ? saydam(vurgu, 0.4) : SAYDAM;
  return (
  <View
    testID={`detay-sira-${e.rank}`}
    style={[
      s.siraSatiri,
      { backgroundColor: zemin, borderColor: kenar },
    ]}
  >
    <SezonYazi renk={e.rank <= 3 ? r.brandGold : r.solukIkincil} boy={12} agirlik="900" mono style={s.siraNo}>
      {e.rank}
    </SezonYazi>
    {e.avatarUrl ? (
      <Image source={{ uri: e.avatarUrl }} style={[s.avatar, { backgroundColor: r.girdi }]} />
    ) : (
      <View style={[s.avatar, { backgroundColor: r.girdi }]} />
    )}
    <SezonYazi renk={e.isMe ? vurgu : r.metin} boy={12} agirlik="600" tekSatir style={s.esnek}>
      {e.name}
    </SezonYazi>
    <SezonYazi renk={r.metin} boy={e.score > 0 ? 12 : 9} agirlik="900" mono tekSatir>
      {e.score > 0 ? kisaSayi(e.score, sezonDili()) : ZERO_LAW.henuz}
    </SezonYazi>
  </View>
  );
};

const Siralama: React.FC<{ tablo?: EtkinlikSiralamasi; vurgu: string; r: SezonRenkleri; yenile: () => void }> = ({
  tablo,
  vurgu,
  r,
  yenile,
}) => (
  <View style={s.bolum} testID="detay-siralama">
    <View style={[s.satirArasi, s.yatay16]}>
      <SezonYazi rol="bolum" renk={saydam(vurgu, 0.8)}>
        LEADERBOARD
      </SezonYazi>
      <Pressable
        testID="detay-siralama-yenile"
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => {
          his('light');
          yenile();
        }}
      >
        <SezonIkon ad="arrow.clockwise" boy={12} renk={vurgu} />
      </Pressable>
    </View>
    {tablo && tablo.entries.length ? (
      <View style={s.liste4}>
        {tablo.entries.map(e => (
          <SiraSatiri key={e.userId} e={e} vurgu={vurgu} r={r} />
        ))}
        {tablo.entries.length === 1 && tablo.entries[0].isMe ? (
          // Tek satırlı (yalnız ben) tablo: onurlu tekil satır; uydurma rakip ASLA eklenmez.
          <SezonYazi rol="mantra" renk={r.solukIkincil} style={s.ust4}>
            {sT('event.detail.boardFirstStands', '')}
          </SezonYazi>
        ) : null}
      </View>
    ) : (
      <SezonYazi renk={r.solukIkincil} boy={11} style={[s.yatay16, s.ust4]} testID="detay-siralama-bos">
        {sT('event.detail.beFirst', 'Be the first to score.')}
      </SezonYazi>
    )}
  </View>
);

const Icerik: React.FC<{ kod: string; vm: ReturnType<typeof useEtkinlikDetayi>; d: EtkinlikDetayi; r: SezonRenkleri }> = ({ vm, d, r }) => {
  const vurgu = rolRengi(etkinlikGorunumu(d.type).rol, r);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.govde} testID="detay-icerik">
      <View style={s.baslik}>
        <YildizAlani adet={42} yukseklik={150} vurgu={vurgu} />
        <SezonIkon ad={etkinlikGorunumu(d.type).ikon} boy={24} renk={vurgu} />
        <SezonYazi renk={r.metin} boy={20} agirlik="700" ortala>
          {d.title}
        </SezonYazi>
        <SezonYazi rol="bolum" renk={r.solukIkincil} testID="detay-zaman">
          {baslikZamani(d)}
        </SezonYazi>
      </View>

      {d.status === 'ENDED' && d.enrolled && d.rank !== undefined ? (
        <View style={[s.sonuc, { backgroundColor: saydam(vurgu, 0.1), borderColor: saydam(vurgu, 0.35) }]} testID="detay-sonuc">
          <SezonYazi rol="bolum" renk={vurgu} ortala>
            {sonucSatiri(d, d.rank)}
          </SezonYazi>
        </View>
      ) : null}

      {d.status === 'ACTIVE' && !d.enrolled ? (
        <GradyanDugme
          testID="detay-katil"
          baslik={vm.katiliyor ? 'Entering…' : sT('event.enter', 'Enter Event')}
          renkler={[vurgu, saydam(vurgu, 0.6)]}
          onPress={() => {
            vm.katil().catch(() => undefined);
          }}
        />
      ) : null}

      {d.hasScore && d.enrolled ? (
        <>
          <Durus d={d} vurgu={vurgu} r={r} />
          {d.status === 'ACTIVE' ? (
            <SezonYazi renk={r.solukIkincil} boy={10} style={s.yatay16} testID="detay-skor-kaynagi">
              {sT('event.detail.scoreSource', '')}
            </SezonYazi>
          ) : null}
        </>
      ) : null}

      {d.packs && d.packs.length ? (
        <PaketRafi
          paketler={d.packs}
          vurgu={vurgu}
          tamamlandi={() => {
            cuzdaniTazele();
            vm.yukle().catch(() => undefined);
          }}
        />
      ) : null}

      {d.rewardConfig.length ? <OdulTablosu d={d} vurgu={vurgu} r={r} /> : null}

      {d.hasScore ? <Siralama tablo={vm.siralama} vurgu={vurgu} r={r} yenile={() => vm.siralamaYukle().catch(() => undefined)} /> : null}
    </ScrollView>
  );
};

export const EtkinlikDetayEkrani: React.FC = () => {
  const r = useSezonRenkleri();
  const kod = (useRoute().params as { code?: string } | undefined)?.code ?? '';
  const vm = useEtkinlikDetayi(kod);
  return (
    <SezonSayfasi baslik={sT('page.event', 'Event')} testID="sk-live-event-detail">
      {vm.detay ? (
        <Icerik kod={kod} vm={vm} d={vm.detay} r={r} />
      ) : vm.yukleniyor ? (
        <Yukleniyor renk={r.menekse} />
      ) : (
        <View style={s.orta} testID="detay-yok">
          <SezonYazi renk={r.solukIkincil} boy={13}>
            {sT('event.detail.unavailable', 'Event unavailable')}
          </SezonYazi>
        </View>
      )}
    </SezonSayfasi>
  );
};

const s = StyleSheet.create({
  govde: { paddingTop: 8, paddingBottom: 48, gap: 16 },
  baslik: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 16 },
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  yatay16: { paddingHorizontal: 16 },
  ust4: { marginTop: 4 },
  bolum: { gap: 6 },
  liste6: { paddingHorizontal: 16, gap: 6 },
  liste4: { paddingHorizontal: 16, gap: 4 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sonuc: { marginHorizontal: 16, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  durus: {
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sag: { alignItems: 'flex-end' },
  odulSatiri: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  siraSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 0.5 },
  siraNo: { width: 26 },
  avatar: { width: 28, height: 28, borderRadius: 14 },
  esnek: { flex: 1 },
});

export default EtkinlikDetayEkrani;
