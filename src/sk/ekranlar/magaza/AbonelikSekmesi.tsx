/**
 * Mağaza › Abonelikler (A-16) — iOS `PurchaseScreen.swift › SubscriptionsContent`.
 *
 * Para yolu A-4'ün `useSubscriptionController`ı (SALT KULLANILIR): plan
 * listesi sunucudan (`tierLevel` + Google ürünü), fiyat Play'den, satın alma
 * ve geri yükleme oradan; hüküm `teslimKarari`. Bu dosya yalnız ÇİZER.
 *
 * ⚠ Aynı anda tek `useIAP`: bu sekme açıkken tek seferlik ürün kancası
 *   (`useIAPController`) BAĞLI DEĞİLDİR — sekmeler ayrı ağaçtır. İkisi birlikte
 *   bağlansa Play olayı iki dinleyiciye düşer (A-4 bulgusu, DURUM).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSubscriptionController } from '../../../hook/subscription/useSubscriptionController';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { magazaDili, mT } from './dil';
import { MIkon } from './ikonlar';
import {
  MBolumEtiketi,
  MDugme,
  MHediyeSeridi,
  MMadde,
  MMagazaHazirDegil,
  MYazi,
} from './bilesenler';
import {
  KADEMELER,
  abonelikFiyati,
  aktifSeviye,
  denemeBilgisi,
  erkenDestekciMi,
  kademeAktifMi,
  kisaSayi,
  siradakiBasamakMi,
  type KademeTanimi,
} from './kurallar';
import { alfa, kademeRengi, MAGAZA_KIMLIK } from './renkler';
import { sayiDizesiMetni, seciliParaDili, yuzdeEki } from '../../sayi/sayi';
import { useSahipOlunanEsyalar, useSiraDurumu } from './veri';

type Plan = ReturnType<typeof useSubscriptionController>['plans'][number];

/** iOS `purchaseSuccessOverlay` süresi — 2,2 sn, sonra ACTIVE hâline döner. */
const TOREN_MS = 2200;

export const AbonelikSekmesi: React.FC = () => {
  const r = useTema().renk;
  const navigation = useNavigation();
  const abone = useSubscriptionController();
  const sahip = useSahipOlunanEsyalar();
  const aktif = aktifSeviye(abone.activeSubscription);
  const erken = aktif === 1 && erkenDestekciMi(abone.activeSubscription);

  // Teslim töreni SUNUCU GERÇEĞİNDEN: aktif seviye yükseldiği an (A-4 hook
  // satın almadan sonra `/subscriptions/active`i tazeler) o kart 2,2 sn
  // "etkinleşti" der. Yerel tahmin yok; seviye artmadıysa tören de yok.
  const onceki = useRef(aktif);
  const [torenSeviyesi, setTorenSeviyesi] = useState<number | null>(null);
  useEffect(() => {
    if (aktif > onceki.current && onceki.current >= 0) {
      setTorenSeviyesi(aktif);
      const t = setTimeout(() => setTorenSeviyesi(null), TOREN_MS);
      onceki.current = aktif;
      return () => clearTimeout(t);
    }
    onceki.current = aktif;
    return undefined;
  }, [aktif]);

  const planlar = useMemo(() => {
    const m = new Map<number, Plan>();
    for (const p of abone.plans) if (!m.has(p.tierLevel)) m.set(p.tierLevel, p);
    return m;
  }, [abone.plans]);

  return (
    <View style={styles.govde} testID="magaza-abonelik">
      <MYazi renk={r.solukIkincil} rol="mantra" ortala>{mT('purchase.subs.wiifm')}</MYazi>

      <YolAndi />

      {KADEMELER.map(k => (
        <KademeKarti
          key={k.anahtar}
          kademe={k}
          plan={planlar.get(k.seviye)}
          aktif={kademeAktifMi(k.seviye, aktif)}
          erken={k.seviye === 1 && erken}
          siradaki={siradakiBasamakMi(k.seviye, aktif)}
          isleniyor={abone.isProcessing}
          hazir={abone.isReady}
          toren={torenSeviyesi !== null && k.seviye === torenSeviyesi}
          sahip={sahip}
          onAbone={storeProductId => abone.purchase(storeProductId)}
        />
      ))}

      <KarsilastirmaSeridi />
      <DusmeOranlari />

      <Pressable
        testID="magaza-karsilastir-rehber"
        accessibilityRole="button"
        onPress={() => {
          his('light');
          yolYurut('tutorials', navigation as never);
        }}
        style={[styles.rehberBag, { backgroundColor: alfa(r.brandCyan, 0.08), borderColor: alfa(r.brandCyan, 0.25) }]}
      >
        <MIkon ad="book.closed.fill" boy={14} renk={r.brandCyan} />
        <View style={styles.esnek}>
          <MYazi renk={r.brandCyan} inter={[13, 'bold']}>{mT('purchase.compare.title')}</MYazi>
          <MYazi renk={r.soluk} inter={[10, 'medium']}>{mT('purchase.compare.sub')}</MYazi>
        </View>
        <MIkon ad="chevron.right" boy={11} renk={r.solukIkincil} />
      </Pressable>

      <MDugme
        testID="magaza-abonelik-geri-yukle"
        etiket={mT('purchase.restore')}
        murekkep={r.brandCyan}
        cerceve={alfa(r.brandCyan, 0.3)}
        bekliyor={abone.isRestoring}
        kapali={abone.isRestoring}
        onPress={() => {
          abone.restore();
        }}
      />
    </View>
  );
};

// ── Kademe kartı (iOS `SubscriptionTierCard`) ───────────────────────────

type KartProps = {
  kademe: KademeTanimi;
  plan: Plan | undefined;
  aktif: boolean;
  erken: boolean;
  siradaki: boolean;
  isleniyor: boolean;
  hazir: boolean;
  toren: boolean;
  sahip: ReadonlySet<string> | null;
  onAbone: (storeProductId: string) => void;
};

const KademeKarti: React.FC<KartProps> = ({ kademe, plan, aktif, erken, siradaki, isleniyor, hazir, toren, sahip, onAbone }) => {
  const t = useTema();
  const r = t.renk;
  const renk = kademeRengi(kademe.anahtar, r);
  const k = kademe.anahtar;
  // FİYAT YALNIZ PLAY'DEN — gelmediyse uydurulmaz, düğme KAPANIR (iOS `isPurchaseBlocked`).
  const fiyat = hazir ? abonelikFiyati(plan?.iapProduct) : '';
  const engelli = fiyat === '' || !plan?.storeProductId;
  const deneme = engelli ? null : denemeBilgisi(plan?.iapProduct);
  const etiket = aktif && erken
    ? mT('purchase.action.activeEarly')
    : aktif
    ? mT('purchase.action.active')
    : fiyat
    ? mT('purchase.action.subscribePrice', fiyat)
    : mT('purchase.action.subscribe');
  const m = kademe.metin;

  return (
    <View
      testID={`magaza-kademe-${k}`}
      style={[
        styles.kademe,
        {
          borderColor: alfa(renk, 0.22 + 0.09 * kademe.rank),
          borderWidth: 1 + 0.16 * kademe.rank,
        },
        siradaki ? [styles.siradakiGolge, { shadowColor: renk }] : null,
      ]}
    >
      <View style={styles.satirArasi}>
        <View style={styles.yatay}>
          <MIkon ad="crown.fill" boy={9 + 2 * kademe.rank} renk={alfa(renk, 0.5 + 0.166 * kademe.rank)} />
          <MYazi renk={renk} inter={[16, 'black']}>{kademe.ad}</MYazi>
          {aktif ? <MIkon ad="checkmark.seal.fill" boy={14} renk={renk} /> : null}
        </View>
        <View style={[styles.rozet, { backgroundColor: alfa(renk, 0.3) }]}>
          <MYazi renk={r.metin} inter={[10, 'semibold']}>{mT(m.rozet)}</MYazi>
        </View>
      </View>

      {siradaki ? <MYazi testID={`magaza-kademe-${k}-siradaki`} renk={renk} rol="satir">{mT('purchase.card.nextAscension')}</MYazi> : null}

      <MYazi renk={r.metin} inter={[16, 'bold']}>{mT(m.ad)}</MYazi>
      <MYazi renk={alfa(r.metin, 0.6)} inter={[12, 'regular']}>{mT(m.aciklama)}</MYazi>

      <MBolumEtiketi ikon="gift.fill" metin={mT('purchase.sec.firstPurchase')} />
      <MHediyeSeridi testID={`magaza-kademe-${k}-serit`} kodlar={kademe.hediyeIkonlari} vurgu={renk} sahip={sahip} />
      {m.ilk.map(a => <MMadde key={a} metin={mT(a)} renk={r.brandCyan} />)}

      <MBolumEtiketi ikon="calendar" metin={mT('purchase.sec.everyMonth')} />
      {m.herAy.map(a => <MMadde key={a} metin={mT(a)} renk={r.brandAmber} />)}

      <MDugme
        testID={`magaza-kademe-${k}-dugme`}
        etiket={etiket}
        dolgu={aktif ? alfa(renk, 0.15) : renk}
        cerceve={aktif ? alfa(renk, 0.6) : undefined}
        murekkep={aktif ? renk : MAGAZA_KIMLIK.inkOnGold}
        kapali={aktif || engelli || isleniyor}
        onPress={() => {
          if (!aktif && plan?.storeProductId) onAbone(plan.storeProductId);
        }}
      />

      {deneme && !aktif ? (
        <MYazi testID={`magaza-kademe-${k}-deneme`} renk={r.solukIkincil} inter={[10, 'medium']} ortala>
          {mT('subs.trial.line', deneme.gun, deneme.sonraFiyat)}
        </MYazi>
      ) : null}
      {engelli && !aktif ? <MMagazaHazirDegil testID={`magaza-kademe-${k}-hazir-degil`} /> : null}

      {toren ? (
        <View testID={`magaza-kademe-${k}-toren`} style={[styles.toren, { backgroundColor: alfa(r.zemin, 0.92), borderColor: renk }]}>
          <MIkon ad="checkmark.seal.fill" boy={28} renk={renk} />
          <MYazi renk={renk} inter={[16, 'black']} ortala>{mT(m.etkin)}</MYazi>
          <MYazi renk={r.metin} inter={[12, 'medium']} ortala>{mT('subs.activated.sub')}</MYazi>
          <MYazi renk={r.soluk} inter={[11, 'medium']} ortala>{mT(m.tamam)}</MYazi>
          <MYazi renk={r.soluk} inter={[11, 'medium']} ortala>{mT('subs.activated.inv')}</MYazi>
        </View>
      ) : null}
    </View>
  );
};

// ── Yol andı (iOS `pathVow` + `PathLedger` + `OrderStandingStrand`) ───────

/**
 * Android'de kuşanılan doktrin (`identityAmbienceLine`) YOK → iOS'un nötr hâli:
 * RONIN + brandCyan, sessiz şiddet (0,035 / 0,16). LFA serisi ve zirve combo
 * iOS'ta cihaz belleğinden okunur; RN'de o kayıt yok → yalnız sunucunun
 * bildiği Order sırası bir sinyaldir. Sinyal yoksa jenerik and (uydurma yok).
 */
const YolAndi: React.FC = () => {
  const r = useTema().renk;
  const vurgu = r.brandCyan;
  const sira = useSiraDurumu();
  const ben = sira?.available ? sira.me : null;
  const rank = ben?.rank ?? null;
  const uyeler = ben ? sira?.orders?.find(o => o.order === ben.order)?.members : undefined;
  const lider = sira?.available && ben ? sira.vanguard?.[0] : undefined;
  return (
    <View testID="magaza-yol-andi" style={[styles.and, { backgroundColor: alfa(vurgu, 0.035), borderColor: alfa(vurgu, 0.16) }]}>
      <MYazi renk={vurgu} rol="bolum">{mT('purchase.path.title', 'RONIN')}</MYazi>
      {rank != null ? (
        <View style={styles.dikey6}>
          <MYazi renk={alfa(r.metin, 0.82)} inter={[12, 'semibold']}>{mT('purchase.path.walked', 'RONIN')}</MYazi>
          <View>
            <MYazi renk={vurgu} mono={[16, '900']}>{`#${rank}`}</MYazi>
            <MYazi renk={r.solukIkincil} mono={[7, '900']}>{mT('purchase.path.rank', ben!.order)}</MYazi>
          </View>
        </View>
      ) : (
        <MYazi renk={alfa(r.metin, 0.82)} inter={[12, 'semibold']}>{mT('purchase.pathVow.neutral')}</MYazi>
      )}
      {ben ? (
        <View testID="magaza-order-seridi" style={styles.dikey4}>
          <MYazi renk={alfa(vurgu, 0.85)} rol="satir">{mT('purchase.orders.notAlone')}</MYazi>
          {uyeler && uyeler > 0 ? (
            <MYazi renk={alfa(r.metin, 0.82)} inter={[11, 'semibold']}>
              {mT('purchase.orders.stand', kisaSayi(uyeler, magazaDili()), halkUst(ben.order))}
            </MYazi>
          ) : null}
          {lider ? (
            <MYazi renk={alfa(vurgu, 0.9)} rol="satir" satir={1}>
              {lider.isMe
                ? mT('purchase.orders.lead', mT(halkAlt(ben.order)))
                : mT('purchase.orders.vanguard', lider.name.toUpperCase())}
            </MYazi>
          ) : null}
        </View>
      ) : null}
      <MYazi renk={alfa(vurgu, 0.75)} inter={[11, 'medium']} italik>{mT('purchase.path.doctrineFallback')}</MYazi>
    </View>
  );
};

/** iOS `OrderStandingStrand.peopleUpper` — kimlik adları çevrilmez. */
const halkUst = (order: string) =>
  ({ bushido: 'STILL HAND', tempest: 'STORMBORN', tetsu: 'UNBROKEN' } as Record<string, string>)[order.toLowerCase()] ?? 'ORDER';
const halkAlt = (order: string) =>
  ({
    bushido: 'purchase.orders.people.bushido',
    tempest: 'purchase.orders.people.tempest',
    tetsu: 'purchase.orders.people.tetsu',
  } as Record<string, string>)[order.toLowerCase()] ?? 'purchase.orders.people.none';

// ── Karşılaştırma (iOS `SubscriptionCompareStrip`) ──────────────────────

const KarsilastirmaSeridi: React.FC = () => {
  const r = useTema().renk;
  const renkler = [r.brandCyan, MAGAZA_KIMLIK.tierPremium, MAGAZA_KIMLIK.tierPro, MAGAZA_KIMLIK.tierUltimate];
  const std = mT('purchase.compare.allStd');
  // iOS tablosunun BİREBİRİ (tier-grant.config.ts'ten türetilmiş; iOS'ta sabit).
  const satirlar: Array<[string, string[], boolean]> = [
    [mT('purchase.compare.firstDrop'), ['1.5K', '4K', '22.5K', '225K'], true],
    [mT('purchase.compare.month2Gold'), ['1.5K', '4K', '22.5K', '225K'], false],
    [mT('purchase.compare.firstGear'), ['1', std, 'Paragon', 'Paragon'], false],
    [mT('purchase.compare.month2Gear'), ['—', std, std, 'Paragon'], true],
    [mT('purchase.compare.masters'), ['—', '1', '2', '4'], false],
  ];
  return (
    <View testID="magaza-karsilastirma" style={styles.dikey8}>
      <MYazi renk={r.soluk} rol="bolum">{mT('purchase.subs.compare')}</MYazi>
      <View style={styles.tablo}>
        <View style={styles.tabloSatiri}>
          <View style={styles.tabloEtiket} />
          {['BASIC', 'PREMIUM', 'PRO', 'ULTIMATE'].map((ad, i) => (
            <MYazi key={ad} renk={renkler[i]} rol="satir" ortala style={styles.esnek}>{ad}</MYazi>
          ))}
        </View>
        {satirlar.map(([etiket, degerler, vurgula], si) => (
          <View key={etiket} style={[styles.tabloSatiri, si % 2 === 0 ? styles.cizgili : null]}>
            <MYazi renk={alfa(r.metin, 0.65)} inter={[10, 'semibold']} style={styles.tabloEtiket}>{etiket}</MYazi>
            {degerler.map((d, i) => (
              <MYazi
                key={`${etiket}-${i}`}
                renk={vurgula && i === 3 ? renkler[3] : alfa(r.metin, 0.85)}
                mono={[10, '700']}
                ortala
                style={styles.esnek}
              >
                {d}
              </MYazi>
            ))}
          </View>
        ))}
      </View>
      <MYazi renk={alfa(MAGAZA_KIMLIK.tierUltimate, 0.9)} inter={[10, 'medium']}>{mT('purchase.compare.closing')}</MYazi>
    </View>
  );
};

// ── LFA düşme oranları (iOS `LFADropRatesSection`) ──────────────────────

/**
 * Oranlar Server `lfa.config.ts BASE_DROP_RATES`in birebiri (iOS'ta da sabit;
 * nöbeti `drop_merdiveni_aynasi_guard.py`). "Hiçbiri" satırı en üstte: en
 * olası sonuç odur ve ödeme ekranında gizlenmez. Oran ondalık DİZE (hane bayt
 * bayt korunur); ayraç ve `%` yeri ekranda dilden (KARAR 52 i: TR `%98,9`).
 */
export const DUSME_ORANLARI: ReadonlyArray<[string, string, string, 'soluk' | string]> = [
  ['purchase.drop.none.tier', 'purchase.drop.none.sub', '98.9', 'soluk'],
  ['Basic', 'purchase.drop.basic.sub', '1.0', MAGAZA_KIMLIK.dropBasicGri],
  ['Normal', 'purchase.drop.normal.sub', '0.0999', MAGAZA_KIMLIK.dropNormal],
  ['Paragon', 'purchase.drop.paragon.sub', '0.0099', MAGAZA_KIMLIK.brandGold],
  ['Ancient', 'purchase.drop.ancient.sub', '0.0009', MAGAZA_KIMLIK.tierAncient],
  ['Primal', 'purchase.drop.primal.sub', '0.00009', MAGAZA_KIMLIK.tierPrimal],
];

const DusmeOranlari: React.FC = () => {
  const r = useTema().renk;
  return (
    <View testID="magaza-dusme-oranlari" style={[styles.dikey8, styles.ustBosluk20]}>
      <MYazi renk={alfa(r.metin, 0.6)} inter={[14, 'bold']}>{mT('purchase.drop.title')}</MYazi>
      <MYazi renk={r.solukIkincil} inter={[11, 'regular']}>{mT('purchase.drop.sub')}</MYazi>
      <View style={styles.oranKutusu}>
        {DUSME_ORANLARI.map(([kademe, alt, oran, renk0]) => {
          const renk = renk0 === 'soluk' ? r.soluk : renk0;
          const ad = kademe.startsWith('purchase.') ? mT('purchase.drop.none.tier') : kademe;
          return (
            <View key={kademe} style={styles.satirArasi}>
              <View style={[styles.yatay, styles.esnek]}>
                <View style={[styles.nokta, { backgroundColor: renk }]} />
                <MYazi renk={alfa(r.metin, 0.7)} inter={[11, 'semibold']}>{ad}</MYazi>
                <MYazi renk={r.solukIkincil} inter={[10, 'regular']} style={styles.esnek}>{`— ${mT(alt)}`}</MYazi>
              </View>
              <MYazi renk={renk} inter={[11, 'bold']}>{yuzdeEki(sayiDizesiMetni(oran, seciliParaDili()), seciliParaDili())}</MYazi>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  govde: { gap: 16, paddingTop: 16, paddingBottom: 24 },
  esnek: { flex: 1 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dikey4: { gap: 4, paddingTop: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  ustBosluk20: { paddingTop: 20 },
  rozet: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  // iOS `.fill(.white.opacity(0.04))` — temadan bağımsız beyaz pus (kart zemini üstünde).
  kademe: { borderRadius: 16, padding: 16, gap: 12, backgroundColor: 'rgba(255,255,255,0.04)' },
  siradakiGolge: { shadowOpacity: 0.32, shadowRadius: 12, elevation: 6 },
  cizgili: { backgroundColor: 'rgba(255,255,255,0.03)' },
  toren: { ...StyleSheet.absoluteFillObject, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 16 },
  and: { borderRadius: 12, borderWidth: 1, padding: 16, gap: 6 },
  rehberBag: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  tablo: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' },
  tabloSatiri: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  tabloEtiket: { width: 86 },
  oranKutusu: { borderRadius: 12, padding: 12, gap: 4, backgroundColor: 'rgba(255,255,255,0.03)' },
  nokta: { width: 8, height: 8, borderRadius: 4 },
});
