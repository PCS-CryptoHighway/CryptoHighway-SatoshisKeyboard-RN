/**
 * ORDER HUB — Doktrin Tarikatları "aidiyet salonu" (A-20; iOS `OrderHubView`).
 *
 * Kuşandığın doktrin = ait olduğun Order (sunucu SAHİPLİKTEN türetir). Haftalık
 * Convergence: üç Order KİŞİ BAŞI yarışır (azınlık cezalanmaz). Karanlık:
 * `available:false` → mühürlü durum.
 *
 * Sıra iOS'unki: hero → dönüş → Crest salonu → (gerçek kapanış penceresi +
 * gerçekten yakın yarış varsa) aciliyet → Convergence → üyeysen katkın,
 * Vanguard, canlı akış (SALUTE); değilsen katılma vaadi.
 */
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema } from '../../../tema';
import { yolYurut } from '../../../kabuk/yol';
import { lonca } from '../dil';
import { SifirYasasi, goreliKisa, kisaSayi } from '../bicim';
import { seciliParaDili } from '../../../sayi/sayi';
import { DOKTRIN_SATIRI, SABIT_RENK, aksan as aksanBul, alfa, doktrin, halk } from '../kimlik';
import { LoncaIkon } from '../ikon';
import { LoncaEkrani, Yazi, inter, mono } from '../ortak';
import type { OrderFeedItem, OrderMe, OrderStanding, OrderStandings, OrderVanguardItem, SaluteItem } from '../servis/tipler';
import {
  cubukOrani,
  kalanRozeti,
  kapanisMetni,
  kapanisPenceresi,
  kisiBasiMetni,
  nufusKanitli,
  taniklikSatiri,
  vanguardKomsulari,
  vanguardSolo,
  yakinYaris,
  yukumlulukSatiri,
} from './hesap';
import { CrestSalonu, KapanisAciliyeti, KaranlikVaat, KatilmaVaadi, OrderDonus, OrderHero, ZaferToreni } from './parcalar';
import { useDonus } from './useDonus';
import { useOrderStandings, useSalute, useZaferToreni, type SaluteDurumu } from './useOrders';

export const OrderHubEkrani: React.FC = () => {
  const t = useTema();
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const q = useOrderStandings();
  const s = q.data;
  const { toren, kapat } = useZaferToreni(s);

  let govde: React.ReactNode;
  if (s?.available && s.orders) {
    govde = <Icerik s={s} orders={s.orders} lfayaGit={() => yolYurut('lfaPlay', navigation)} />;
  } else if (q.isLoading) {
    govde = (
      <View style={styles.orta}>
        <ActivityIndicator testID="orders-yukleniyor" color={t.renk.brandCyan} />
      </View>
    );
  } else {
    govde = <KaranlikVaat />;
  }

  return (
    <LoncaEkrani yol="orders" testID="lonca-orders">
      {govde}
      {toren ? <ZaferToreni order={toren.order} kapat={kapat} /> : null}
    </LoncaEkrani>
  );
};

const Icerik: React.FC<{ s: OrderStandings; orders: OrderStanding[]; lfayaGit: () => void }> = ({ s, orders, lfayaGit }) => {
  const t = useTema();
  const salute = useSalute();
  const me = s.me ?? null;
  const benimOrder = me?.order ?? null;
  const heroAksan = benimOrder ? aksanBul(benimOrder, t.renk.brandCyan) : t.renk.menekse;
  // Kendi Order'ının GERÇEK üye sayısı (bu hafta katkı üreten distinct kullanıcı).
  const benimUyeler = benimOrder ? orders.find(o => o.order === benimOrder)?.members ?? null : null;
  const benimSatir = me ? orders.find(o => o.order === me.order) : undefined;
  const d = doktrin(benimOrder);
  const donus = useDonus(
    me && benimSatir
      ? {
          kolektifPuan: benimSatir.points,
          uyeler: benimSatir.members,
          haftaAnahtari: s.weekKey ?? '',
          crestler: s.crests ?? 0,
          siram: me.rank,
        }
      : null,
  );
  const pencere = me && s.settlementAt ? kapanisPenceresi(s.settlementAt) : null;
  const yaris = me && pencere ? yakinYaris(orders, me.order) : null;

  return (
    <ScrollView testID="orders-icerik" contentContainerStyle={styles.govde} showsVerticalScrollIndicator={false}>
      <OrderHero
        benimOrder={benimOrder}
        aksan={heroAksan}
        uyeler={benimUyeler}
        doktrinSatiri={d ? DOKTRIN_SATIRI[d] : null}
        halkAdi={benimOrder ? halk(benimOrder) : null}
      />
      {me && benimSatir ? (
        <OrderDonus
          aksan={aksanBul(me.order, t.renk.brandCyan)}
          halkAdi={halk(me.order)}
          satirlar={donus.satirlar}
          gunUzak={donus.gunUzak}
        />
      ) : null}
      {me ? <CrestSalonu crestler={s.crests ?? 0} aksan={heroAksan} sonHafta={s.lastWin?.weekKey || null} /> : null}
      {me && pencere && yaris ? (
        <KapanisAciliyeti
          aksan={aksanBul(me.order, t.renk.brandCyan)}
          geride={yaris.geride}
          farkYuzde={yaris.farkYuzde}
          benimHalk={halk(me.order)}
          rakipHalk={halk(yaris.rakipOrder)}
          kalan={pencere}
        />
      ) : null}
      <Convergence orders={orders} benimOrder={benimOrder} haftaAnahtari={s.weekKey ?? null} />
      {me ? (
        <>
          <Katkin me={me} aksan={aksanBul(me.order, t.renk.brandCyan)} uyeler={benimUyeler} />
          {s.vanguard && s.vanguard.length > 0 ? (
            <Vanguard v={s.vanguard} aksan={aksanBul(me.order, t.renk.brandCyan)} />
          ) : null}
          {s.feed && s.feed.length > 0 ? (
            <Akis feed={s.feed} order={me.order} aksan={aksanBul(me.order, t.renk.brandCyan)} salute={salute} />
          ) : null}
        </>
      ) : (
        <KatilmaVaadi lfayaGit={lfayaGit} />
      )}
    </ScrollView>
  );
};

// ── The Convergence ───────────────────────────────────────────────────────

const Convergence: React.FC<{ orders: OrderStanding[]; benimOrder: string | null; haftaAnahtari: string | null }> = ({
  orders,
  benimOrder,
  haftaAnahtari,
}) => {
  const t = useTema();
  const enYuksek = Math.max(1, ...orders.map(o => o.perCapita));
  const kapanis = kapanisMetni(haftaAnahtari);
  const yuk = yukumlulukSatiri(orders, benimOrder);
  const benimAksan = benimOrder ? aksanBul(benimOrder, t.renk.brandCyan) : t.renk.brandCyan;
  return (
    <View testID="orders-convergence" style={styles.bosluk8}>
      <View style={[styles.satirOrta, styles.yan]}>
        <Yazi stil={[t.yazi.bolum, { flex: 1 }]} renk={alfa(t.renk.altinMetin, 0.85)}>{lonca('orders.convergence.title')}</Yazi>
        {kapanis ? (
          <View style={[styles.satirOrta, styles.bosluk2]}>
            <LoncaIkon ad="hourglass" boy={7} renk={t.renk.brandAmber} />
            <Yazi testID="orders-kapanis" stil={t.yazi.satir} renk={t.renk.brandAmber} tekSatir>{kapanis}</Yazi>
          </View>
        ) : (
          <Yazi stil={mono(8, 'bold')} renk={t.renk.solukIkincil}>{lonca('orders.convergence.thisWeek')}</Yazi>
        )}
      </View>
      <View style={[styles.yan, styles.bosluk8]}>
        {orders.map((o, i) => (
          <ConvergenceSatiri key={o.order} o={o} sira={i + 1} benim={o.order === benimOrder} enYuksek={enYuksek} />
        ))}
      </View>
      {yuk && benimOrder ? (
        <View
          testID="orders-yukumluluk"
          style={[styles.serit, styles.yanBosluk, { backgroundColor: alfa(benimAksan, 0.1), borderColor: alfa(benimAksan, 0.32) }]}
        >
          <LoncaIkon ad={yuk.onde ? 'shield.lefthalf.filled' : 'flame.fill'} boy={11} renk={benimAksan} />
          <Yazi stil={[inter(11, 'semibold'), { flex: 1 }]} renk={t.renk.metin}>{yuk.metin}</Yazi>
        </View>
      ) : null}
      <Yazi stil={[inter(9, 'medium'), styles.yan, { paddingTop: 2 }]} renk={alfa(t.renk.solukIkincil, 0.7)}>
        {lonca('orderhub.percapita.explain')}
      </Yazi>
    </View>
  );
};

const ConvergenceSatiri: React.FC<{ o: OrderStanding; sira: number; benim: boolean; enYuksek: number }> = ({
  o,
  sira,
  benim,
  enYuksek,
}) => {
  const t = useTema();
  const a = aksanBul(o.order, t.renk.brandCyan);
  const oran = cubukOrani(o.perCapita, enYuksek);
  return (
    <View
      testID={`orders-sira-${o.order}`}
      style={[
        styles.convSatir,
        benim ? styles.cizgiKalin : styles.cizgiInce,
        {
          backgroundColor: benim ? alfa(a, 0.1) : t.renk.kart,
          borderColor: alfa(a, benim ? 0.4 : 0.15),
        },
      ]}
    >
      <View style={styles.satirOrta}>
        <Yazi stil={[mono(11, 'black'), { width: 16, textAlign: 'center' }]} renk={sira === 1 ? t.renk.brandGold : t.renk.solukIkincil}>
          {String(sira)}
        </Yazi>
        <Yazi stil={t.yazi.bolum} renk={benim ? a : t.renk.metin}>{halk(o.order)}</Yazi>
        {benim ? (
          <View style={[styles.cip, { backgroundColor: alfa(a, 0.12), borderColor: alfa(a, 0.35) }]}>
            <Yazi stil={mono(7, 'black')} aralik={1} renk={a}>YOU</Yazi>
          </View>
        ) : null}
        <View style={styles.esne} />
        {/* ZERO LAW — puan üretmemiş Order "0 / member" basmaz. */}
        <Yazi testID={`orders-kisibasi-${o.order}`} stil={mono(9, 'bold')} renk={t.renk.solukIkincil}>{kisiBasiMetni(o.perCapita)}</Yazi>
      </View>
      <View style={[styles.cubuk, { backgroundColor: t.renk.girdi }]}>
        <View
          testID={`orders-cubuk-${o.order}`}
          style={[styles.cubukDolu, { width: `${oran * 100}%`, backgroundColor: alfa(a, benim ? 1 : 0.7) }]}
        />
      </View>
    </View>
  );
};

// ── Senin katkın ──────────────────────────────────────────────────────────

const Katkin: React.FC<{ me: OrderMe; aksan: string; uyeler: number | null }> = ({ me, aksan, uyeler }) => {
  const t = useTema();
  const sira = SifirYasasi.rank(me.rank);
  return (
    <View style={styles.katkinKap}>
      <View
        testID="orders-katkin"
        style={[styles.katkin, styles.yanBosluk, { backgroundColor: alfa(aksan, 0.1), borderColor: alfa(aksan, 0.35) }]}
      >
        <View style={styles.katkinSol}>
          <Yazi stil={t.yazi.satir} renk={t.renk.solukIkincil}>{lonca('orders.yourContribution')}</Yazi>
          {/* ZERO LAW — haftalık sıfırlamadan sonra katkı "0" basmaz. */}
          <Yazi
            testID="orders-katki-degeri"
            stil={mono(me.points > 0 ? 20 : 13, 'black')}
            renk={aksan}
            tekSatir
            accessibilityLabel={me.points > 0 ? `${me.points} ${lonca('a11y.noun.contributionPoints')}` : SifirYasasi.notYet}
          >
            {me.points > 0 ? kisaSayi(me.points, seciliParaDili()) : SifirYasasi.notYet}
          </Yazi>
        </View>
        <View style={styles.katkinSag}>
          <Yazi stil={t.yazi.satir} renk={t.renk.solukIkincil}>{lonca('orders.yourRank')}</Yazi>
          <Yazi testID="orders-sira-degeri" stil={mono(SifirYasasi.kelimeMi(sira) ? 13 : 20, 'black')} renk={t.renk.metin} tekSatir>
            {sira}
          </Yazi>
        </View>
      </View>
      {/* "You are not alone" BİR NÜFUS İDDİASI: yalnız members ≥ 2 iken kanıtlı. */}
      <Yazi
        testID="orders-nufus"
        stil={[inter(9, 'medium'), styles.yan, { marginTop: 5, textAlign: 'center' }]}
        renk={alfa(t.renk.solukIkincil, 0.7)}
      >
        {lonca(nufusKanitli(uyeler) ? 'orderhub.feeds.line' : 'orderhub.feeds.quiet', halk(me.order))}
      </Yazi>
    </View>
  );
};

// ── Vanguard ──────────────────────────────────────────────────────────────

const Vanguard: React.FC<{ v: OrderVanguardItem[]; aksan: string }> = ({ v, aksan }) => {
  const t = useTema();
  const solo = vanguardSolo(v);
  const komsular = vanguardKomsulari(v);
  return (
    <View testID="orders-vanguard" style={styles.bosluk6}>
      <Yazi stil={[t.yazi.bolum, styles.yan]} renk={alfa(aksan, 0.85)}>
        {lonca(solo ? 'orderHub.week.solo' : 'orderHub.week.vanguard')}
      </Yazi>
      <View style={[styles.yan, styles.bosluk4]}>
        {v.map(x => {
          const tac = x.rank === 1 && !solo;
          return (
            <View key={x.rank} style={styles.bosluk2}>
              <View
                testID={`orders-vanguard-${x.rank}`}
                style={[styles.vanguardSatir, { backgroundColor: x.isMe ? alfa(aksan, 0.1) : t.renk.kart }]}
              >
                <View style={styles.ikon18}>
                  <LoncaIkon ad={tac ? 'crown.fill' : 'shield.fill'} boy={11} renk={tac ? t.renk.brandGold : alfa(aksan, 0.7)} />
                </View>
                <Yazi stil={inter(12, 'semibold')} renk={x.isMe ? aksan : t.renk.metin} numberOfLines={1}>{x.name}</Yazi>
                {x.isMe ? <Yazi stil={mono(7, 'black')} aralik={1} renk={aksan}>YOU</Yazi> : null}
                <View style={styles.esne} />
                <Yazi stil={mono(x.points > 0 ? 11 : 9, 'black')} renk={t.renk.metin} tekSatir>
                  {x.points > 0 ? kisaSayi(x.points, seciliParaDili()) : SifirYasasi.notYet}
                </Yazi>
              </View>
              {x.isMe && komsular.length > 0 ? (
                <View testID="orders-vanguard-komsu" style={styles.komsular}>
                  {komsular.map((k, i) => (
                    <View key={i} style={styles.satirOrta}>
                      <View style={styles.ikon14}>
                        <LoncaIkon ad={k.ikon === 'yukari' ? 'arrow.up.forward' : 'shield.fill'} boy={9} renk={alfa(aksan, 0.85)} />
                      </View>
                      <Yazi stil={[inter(9, 'medium'), { flex: 1 }]} renk={t.renk.solukIkincil} tekSatir>{k.metin}</Yazi>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
};

// ── Canlı akış + SALUTE ───────────────────────────────────────────────────

const Akis: React.FC<{ feed: OrderFeedItem[]; order: string; aksan: string; salute: SaluteDurumu }> = ({
  feed,
  order,
  aksan,
  salute,
}) => {
  const t = useTema();
  const tanik = taniklikSatiri(salute.tanik);
  // Canlı uç yüklenene kadar standings akışı AYNEN görünür; jest yalnız sunucu kimlikli satırlarda.
  const canli = salute.yuklendi && salute.ogeler.length > 0;
  return (
    <View testID="orders-akis" style={styles.bosluk6}>
      <View style={[styles.satirOrta, styles.yan, styles.bosluk4]}>
        <View style={[styles.canliNokta, { backgroundColor: t.renk.kazanc }]} />
        <Yazi stil={[t.yazi.bolum, { flex: 1 }]} renk={alfa(aksan, 0.85)}>{lonca('orders.hub.live', halk(order))}</Yazi>
        {salute.yuklendi ? (
          <View
            testID="orders-salute-rozet"
            style={[
              styles.rozet,
              { backgroundColor: alfa(salute.kalan > 0 ? aksan : SABIT_RENK.solukKoyu2, 0.12) },
            ]}
          >
            <LoncaIkon ad="hand.raised.fill" boy={8} renk={salute.kalan > 0 ? alfa(aksan, 0.9) : t.renk.solukIkincil} />
            <Yazi stil={t.yazi.satir} renk={salute.kalan > 0 ? alfa(aksan, 0.9) : t.renk.solukIkincil}>{kalanRozeti(salute.kalan)}</Yazi>
          </View>
        ) : null}
      </View>
      {tanik ? (
        <View testID="orders-tanik" style={[styles.satirOrta, styles.yan, styles.bosluk6]}>
          <LoncaIkon ad="eye.fill" boy={9} renk={alfa(aksan, 0.9)} />
          <Yazi stil={mono(9, 'bold')} renk={t.renk.solukIkincil} tekSatir>{tanik}</Yazi>
        </View>
      ) : null}
      {/* Kota bittiğinde SEBEBİ söylenir — sessiz ölü buton yok. */}
      {salute.ret ? (
        <Yazi testID="orders-salute-ret" stil={[mono(9, 'medium'), styles.yan]} renk={t.renk.solukIkincil} numberOfLines={2}>
          {salute.ret}
        </Yazi>
      ) : null}
      <View style={[styles.yan, styles.bosluk4]}>
        {canli
          ? salute.ogeler.map(o => (
              <AkisSatiri key={o.id} kind={o.kind} username={o.username} label={o.label} at={o.at} aksan={aksan} oge={o} salute={salute} />
            ))
          : feed.map(f => (
              <AkisSatiri key={`${f.username}-${f.at}-${f.label}`} kind={f.kind} username={f.username} label={f.label} at={f.at} aksan={aksan} />
            ))}
      </View>
    </View>
  );
};

const AkisSatiri: React.FC<{
  kind: string;
  username: string;
  label: string;
  at: string;
  aksan: string;
  oge?: SaluteItem;
  salute?: SaluteDurumu;
}> = ({ kind, username, label, at, aksan, oge, salute }) => {
  const t = useTema();
  const ikon = kind === 'JOIN' ? 'person.badge.plus' : kind === 'DROP' ? 'sparkles' : 'bolt.fill';
  return (
    <View testID={oge ? `orders-an-${oge.id}` : 'orders-an'} style={[styles.akisSatir, { backgroundColor: t.renk.kart }]}>
      <View style={styles.ikon18}>
        <LoncaIkon ad={ikon} boy={11} renk={aksan} />
      </View>
      <Yazi stil={inter(11, 'bold')} renk={t.renk.metin} numberOfLines={1}>{username}</Yazi>
      <Yazi stil={mono(10, 'bold')} renk={alfa(aksan, 0.9)} numberOfLines={1}>{label}</Yazi>
      <View style={styles.esne} />
      <Yazi stil={mono(8, 'medium')} renk={t.renk.solukIkincil}>{goreliKisa(at)}</Yazi>
      {oge && salute ? <SaluteDenetimi oge={oge} salute={salute} aksan={aksan} /> : null}
    </View>
  );
};

/** Tek jest. Kendi anın SALUTE ALMAZ — orada sayı bir ÖDÜLDÜR, düğme değil. */
const SaluteDenetimi: React.FC<{ oge: SaluteItem; salute: SaluteDurumu; aksan: string }> = ({ oge, salute, aksan }) => {
  const t = useTema();
  if (oge.mine) {
    const renk = oge.salutes > 0 ? alfa(aksan, 0.9) : t.renk.solukIkincil;
    return (
      <View testID={`orders-benim-an-${oge.id}`} style={[styles.satirOrta, styles.salute]}>
        <LoncaIkon ad="eye.fill" boy={9} renk={renk} />
        {oge.salutes > 0 ? <Yazi stil={mono(9, 'black')} renk={renk}>{String(oge.salutes)}</Yazi> : null}
      </View>
    );
  }
  const kapali = oge.saluted || salute.kalan <= 0 || salute.bekleyen.has(oge.id);
  const renk = oge.saluted ? aksan : salute.kalan > 0 ? alfa(aksan, 0.55) : t.renk.solukIkincil;
  return (
    <Pressable
      testID={`orders-selamla-${oge.id}`}
      accessibilityRole="button"
      accessibilityState={{ disabled: kapali, selected: oge.saluted }}
      disabled={kapali}
      hitSlop={8}
      onPress={() => salute.selamla(oge.id)}
      style={[styles.satirOrta, styles.salute]}
    >
      <LoncaIkon ad={oge.saluted ? 'hand.raised.fill' : 'hand.raised'} boy={10} renk={renk} />
      {oge.salutes > 0 ? <Yazi stil={mono(9, 'black')} renk={renk}>{String(oge.salutes)}</Yazi> : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  esne: { flex: 1 },
  bosluk2: { gap: 2 },
  bosluk4: { gap: 4 },
  bosluk6: { gap: 6 },
  bosluk8: { gap: 8 },
  cizgiKalin: { borderWidth: 1 },
  cizgiInce: { borderWidth: 0.5 },
  katkinKap: { paddingBottom: 20 },
  katkinSol: { gap: 2, flex: 1 },
  katkinSag: { gap: 2, alignItems: 'flex-end' },
  ikon18: { width: 18, alignItems: 'center' },
  ikon14: { width: 14, alignItems: 'center' },
  komsular: { gap: 2, paddingHorizontal: 12 },
  govde: { paddingTop: 8, paddingBottom: 48, gap: 16 },
  yan: { paddingHorizontal: 16 },
  yanBosluk: { marginHorizontal: 16 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  serit: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, marginTop: 2 },
  convSatir: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, gap: 4 },
  cip: { paddingHorizontal: 4, borderRadius: 999, borderWidth: 0.5 },
  cubuk: { height: 6, borderRadius: 2, overflow: 'hidden' },
  cubukDolu: { height: 6, borderRadius: 2, minWidth: 6 },
  katkin: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  vanguardSatir: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  canliNokta: { width: 6, height: 6, borderRadius: 3 },
  rozet: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999 },
  akisSatir: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  salute: { minWidth: 26, justifyContent: 'flex-end', gap: 2 },
});
