/**
 * Mağaza › Gold (A-16) — iOS `PurchaseScreen.swift › GoldContent` + `GoldTierRow`
 * + M2 I3-f planının **GET H2O** bölümü (H2O TOPUP `h2o_tier_1..3`).
 *
 * Para yolu A-4'ün `useIAPController`ı (SALT KULLANILIR): kademeler sunucu
 * kataloğundan (`GET /caravan/topups`, GOLD + H2O), fiyat Play'den, gövde
 * `TOPUP {topupId}`, hüküm `teslimKarari`, oyuncuya söz A-4'ün.
 *
 * H2O kapısı: Server ödeme SONRASI 410 döndürmesin diye (`purchase.service.ts:395`)
 * aynı iki bayrak aynı kaynaktan (şemsiye dünya değeri `/sk/bootstrap`, modül
 * kullanıcı değeri `/config/flags`; `sozlesme.ts › H2O_SEMSIYE_BAYRAGI`) açık
 * değilse H2O düğmesi ÇİZİLMEZ ve Play ürünü istenmez; bölüm kapalı olduğunu
 * söyler. Bayrak okunamadıysa kapalı.
 */
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useIAPController, type IAPOutcome } from '../../../hook/iap/useIAPController';
import { purchase } from '../../../services/caravan/caravan.service';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { magazaDili, mT } from './dil';
import { MIkon } from './ikonlar';
import { MDugme, MDurumSatiri, MMagazaHazirDegil, MYazi } from './bilesenler';
import {
  enIyiOran,
  fiyatHazirMi,
  goldPaketAdi,
  h2oAcikMi,
  miktarBicimi,
  miktaraGore,
  reforgeSeviyesi,
} from './kurallar';
import { alfa, MAGAZA_KIMLIK } from './renkler';
import type { TopupSatiri } from './sozlesme';
import type { Okuma } from './servis';
import { useGoldKademeleri, useH2oKademeleri, useH2oKapisi, useTeslimSonrasiTazele } from './veri';

/** iOS P2 satır-içi onay süresi (1,6 sn). */
const ONAY_MS = 1600;

const listesi = (o: Okuma<TopupSatiri[]> | undefined): TopupSatiri[] => (o?.durum === 'tamam' ? o.veri : []);

export const GoldSekmesi: React.FC<{ onSekme: (s: 'gold') => void }> = ({ onSekme }) => {
  const r = useTema().renk;
  const gold = useGoldKademeleri();
  const h2o = useH2oKademeleri();
  const kapi = useH2oKapisi();
  const tazele = useTeslimSonrasiTazele();
  const h2oAcik = h2oAcikMi(kapi.data);

  const goldSatirlari = useMemo(() => miktaraGore(listesi(gold.data)), [gold.data]);
  const h2oSatirlari = useMemo(() => (h2oAcik ? miktaraGore(listesi(h2o.data)) : []), [h2o.data, h2oAcik]);
  const satirlar = useMemo(() => [...goldSatirlari, ...h2oSatirlari], [goldSatirlari, h2oSatirlari]);
  const urunler = useMemo(
    () => satirlar.map(s => s.googleProductId).filter((x): x is string => !!x),
    [satirlar],
  );

  const [onaylanan, setOnaylanan] = useState<string | null>(null);
  const zaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (zaman.current) clearTimeout(zaman.current);
  }, []);
  const onOutcome = (o: IAPOutcome) => {
    if (o.kind !== 'delivered') return;
    // Sunucu "teslim edildi" dedi: cüzdan/envanter REST'ten yeniden okunur,
    // satır 1,6 sn "+N" der. Başka hiçbir hüküm tören almaz.
    tazele();
    setOnaylanan(o.productId);
    if (zaman.current) clearTimeout(zaman.current);
    zaman.current = setTimeout(() => setOnaylanan(null), ONAY_MS);
  };

  const iap = useIAPController({
    productIds: urunler,
    backendItems: satirlar.map(s => ({ id: s.id, googleProductId: s.googleProductId ?? null, currency: s.currency })),
    onBackendPurchase: purchase,
    onOutcome,
  });

  const fiyat = (s: TopupSatiri) => (s.googleProductId ? iap.storeProducts[s.googleProductId]?.displayPrice ?? '' : '');
  const enIyi = enIyiOran(goldSatirlari, id => (id ? iap.storeProducts[id]?.price ?? null : null));
  const [primer, setPrimer] = useState(false);

  return (
    <View style={styles.govde} testID="magaza-gold">
      {/* Gold Vault — statik altın ambiyans (iOS: tek-atış ışık; burada animasyonsuz). */}
      <View style={[styles.kasa, { backgroundColor: alfa(MAGAZA_KIMLIK.brandGold, 0.06), borderColor: alfa(MAGAZA_KIMLIK.brandGold, 0.18) }]}>
        <MYazi renk={r.altinMetin} rol="bolum">{mT('purchase.goldRail.title')}</MYazi>
        <MYazi renk={r.soluk} inter={[12, 'medium']}>{mT('purchase.goldRail.subtitle')}</MYazi>
        {/* iOS `VaultProvisionLine` — kuşanma Android'de yok → nötr RONIN / brandCyan. */}
        <MYazi renk={r.solukIkincil} inter={[10, 'medium']} ortala satir={2}>
          {mT('purchase.goldRail.orderLine.prefix')}
          <MYazi renk={r.brandCyan} inter={[10, 'medium']}>RONIN</MYazi>
          {mT('purchase.goldRail.orderLine.suffix')}
        </MYazi>
        <Pressable
          testID="magaza-para-kurali"
          accessibilityRole="button"
          accessibilityLabel={mT('currency.rule.title')}
          onPress={() => {
            his('light');
            setPrimer(true);
          }}
          style={styles.kural}
        >
          <MYazi renk={r.solukIkincil} mono={[7, '900']} satir={1}>{mT('currency.rule.strip')}</MYazi>
        </Pressable>
      </View>

      <OkumaDurumu o={gold.data} testID="magaza-gold-durum" />

      {goldSatirlari.map((s, i) => (
        <KademeSatiri
          key={s.id}
          testID={`magaza-gold-${i}`}
          ad={goldPaketAdi(i)}
          miktar={`${miktarBicimi(s.amount, magazaDili())} GOLD`}
          altSatir={mT('purchase.gold.forgeLevels', `${reforgeSeviyesi(s.amount)}`)}
          fiyat={fiyat(s)}
          sikke={Math.min(i, 2)}
          enIyi={s.id === enIyi}
          onaylandi={!!s.googleProductId && onaylanan === s.googleProductId}
          bekliyor={!!s.googleProductId && iap.processingSku === s.googleProductId}
          mesgul={iap.isProcessing}
          onAl={() => s.googleProductId && iap.requestPurchase(s.googleProductId)}
        />
      ))}

      {gold.data?.durum === 'tamam' && goldSatirlari.length === 0 ? (
        // iOS: "Loading" yalnız gerçekten yüklenirken; boş katalogda yeniden okuma düğmesi.
        <MDugme testID="magaza-gold-yeniden" etiket={mT('purchase.reread')} murekkep={r.brandCyan} onPress={() => gold.refetch()} />
      ) : null}
      {gold.isLoading ? <MYazi renk={r.solukIkincil} mono={[11, '600']} ortala>{mT('purchase.gold.loading')}</MYazi> : null}

      <H2oBolumu
        acik={h2oAcik}
        // `/config/flags` okunamadıysa sunucuya ulaşılamıyor → OFFLINE. Yalnız
        // `/sk/bootstrap` düştüyse sunucu cevap veriyor demektir; A-3 okuyucusu
        // 404'ü (şemsiye kapalı) "okunamadı"dan ayırmaz → KAPALI denir.
        okunamadi={!kapi.isLoading && kapi.data?.modul == null}
        okuma={h2o.data}
        satirlar={h2oSatirlari}
        fiyat={fiyat}
        onaylanan={onaylanan}
        isleniyorSku={iap.processingSku}
        mesgul={iap.isProcessing}
        onAl={id => iap.requestPurchase(id)}
      />

      <View style={styles.neDir}>
        <View style={styles.yatay}>
          <MIkon ad="info.circle" boy={14} renk={r.brandCyan} />
          <MYazi renk={alfa(r.metin, 0.6)} inter={[12, 'bold']}>{mT('purchase.gold.what')}</MYazi>
        </View>
        <MYazi renk={r.solukIkincil} inter={[11, 'regular']}>{mT('purchase.gold.body')}</MYazi>
      </View>

      <ParaPrimeri acik={primer} onKapat={() => setPrimer(false)} onGold={() => onSekme('gold')} />
    </View>
  );
};

/** Liste okunamadıysa dürüst satır: OFFLINE ya da sunucu reddi. */
const OkumaDurumu: React.FC<{ o: Okuma<unknown> | undefined; testID: string }> = ({ o, testID }) => {
  if (!o || o.durum === 'tamam') return null;
  return (
    <MDurumSatiri
      testID={testID}
      alarm
      metin={o.durum === 'offline' ? mT('sk.m3.durum.offline') : mT('offer.fault.storeNotReady')}
    />
  );
};

// ── H2O (M2 I3-f) ──────────────────────────────────────────────────────

type H2oProps = {
  acik: boolean;
  okunamadi: boolean;
  okuma: Okuma<TopupSatiri[]> | undefined;
  satirlar: TopupSatiri[];
  fiyat: (s: TopupSatiri) => string;
  onaylanan: string | null;
  isleniyorSku: string | null;
  mesgul: boolean;
  onAl: (googleId: string) => void;
};

/**
 * H2O kademeleri. iOS'ta bu bölümün metni HENÜZ YOK (I3-f yazılmadı) →
 * yeni metin uydurulmaz: başlık `sk.birim.h2o`, durum satırları kabuğun
 * mevcut `sk.m3.durum.*` dili, satır = miktar + Play fiyatı.
 */
const H2oBolumu: React.FC<H2oProps> = ({ acik, okunamadi, okuma, satirlar, fiyat, onaylanan, isleniyorSku, mesgul, onAl }) => {
  const r = useTema().renk;
  const durum = !acik
    ? okunamadi
      ? mT('sk.m3.durum.offline')
      : mT('sk.m3.durum.kapali')
    : okuma?.durum === 'offline'
    ? mT('sk.m3.durum.offline')
    : okuma?.durum === 'tamam' && satirlar.length === 0
    ? mT('sk.m3.durum.bos')
    : null;
  return (
    <View testID="magaza-h2o" style={[styles.h2o, { borderColor: alfa(r.veri, 0.18), backgroundColor: alfa(r.veri, 0.04) }]}>
      <MYazi renk={r.veri} rol="bolum">{mT('sk.birim.h2o')}</MYazi>
      {durum ? <MYazi testID="magaza-h2o-durum" renk={r.solukIkincil} rol="satirMetni">{durum}</MYazi> : null}
      {acik
        ? satirlar.map((s, i) => (
            <KademeSatiri
              key={s.id}
              testID={`magaza-h2o-${i}`}
              ad={`${miktarBicimi(s.amount, magazaDili())} H2O`}
              fiyat={fiyat(s)}
              sikke={Math.min(i, 2)}
              renk={r.veri}
              onaylandi={!!s.googleProductId && onaylanan === s.googleProductId}
              bekliyor={!!s.googleProductId && isleniyorSku === s.googleProductId}
              mesgul={mesgul}
              onAl={() => s.googleProductId && onAl(s.googleProductId)}
            />
          ))
        : null}
    </View>
  );
};

// ── Kademe satırı (iOS `GoldTierRow`) ───────────────────────────────────

type SatirProps = {
  testID: string;
  ad: string;
  miktar?: string;
  altSatir?: string;
  fiyat: string;
  sikke: number;
  renk?: string;
  enIyi?: boolean;
  onaylandi: boolean;
  bekliyor: boolean;
  mesgul: boolean;
  onAl: () => void;
};

const KademeSatiri: React.FC<SatirProps> = ({ testID, ad, miktar, altSatir, fiyat, sikke, renk, enIyi, onaylandi, bekliyor, mesgul, onAl }) => {
  const r = useTema().renk;
  const sikkeRengi = renk ?? MAGAZA_KIMLIK.brandGold;
  // FİYAT HENÜZ GELMEDİ → düğme çizilir ama BASILAMAZ + nedeni söylenir.
  const hazir = fiyatHazirMi(fiyat);
  return (
    <View testID={testID} style={[styles.satir, { borderColor: alfa(sikkeRengi, 0.15) }]}>
      <View style={styles.sikkeler}>
        {Array.from({ length: sikke + 1 }, (_, i) => (
          <View
            key={i}
            style={[styles.sikke, { backgroundColor: sikkeRengi, borderColor: alfa(MAGAZA_KIMLIK.inkOnGold, 0.35), left: i * 3 }]}
          />
        ))}
        {!renk ? <MYazi renk={MAGAZA_KIMLIK.inkOnGold} inter={[20, 'black']} style={styles.sikkeHarf}>G</MYazi> : null}
      </View>
      <View style={styles.esnek}>
        <MYazi renk={r.metin} inter={[14, 'bold']}>{ad}</MYazi>
        {miktar ? <MYazi renk={alfa(r.altinMetin, 0.7)} inter={[11, 'semibold']}>{miktar}</MYazi> : null}
        {altSatir ? <MYazi renk={r.solukIkincil} mono={[9, '500']}>{altSatir}</MYazi> : null}
        {!hazir ? <MMagazaHazirDegil testID={`${testID}-hazir-degil`} /> : null}
        {onaylandi ? <MYazi testID={`${testID}-onay`} renk={r.altinMetin} mono={[11, '900']}>{`+${miktar ?? ad}`}</MYazi> : null}
      </View>
      <MDugme
        testID={`${testID}-dugme`}
        etiket={hazir ? fiyat : '—'}
        ikon={onaylandi ? 'checkmark.circle.fill' : undefined}
        dolgu={r.brandAmber}
        murekkep={r.vurguUstu}
        bekliyor={bekliyor}
        kapali={onaylandi || !hazir || mesgul}
        sonuk={!hazir}
        onPress={onAl}
        style={styles.satirDugme}
      />
      {enIyi ? (
        <View testID={`${testID}-en-iyi`} style={[styles.enIyi, { backgroundColor: r.brandAmber }]}>
          <MYazi renk={r.vurguUstu} rol="satir">{mT('purchase.gold.bestRate')}</MYazi>
        </View>
      ) : null}
    </View>
  );
};

// ── İki para kuralı (iOS `CurrencyPrimerSheet`) ─────────────────────────

const ParaPrimeri: React.FC<{ acik: boolean; onKapat: () => void; onGold: () => void }> = ({ acik, onKapat, onGold }) => {
  const r = useTema().renk;
  const navigation = useNavigation();
  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={onKapat}>
      <View style={styles.perde}>
        <View testID="magaza-para-primeri" style={[styles.sayfa, { backgroundColor: r.zemin, borderColor: r.cizgi }]}>
          <View style={styles.satirArasi}>
            <MYazi renk={r.metin} inter={[20, 'bold']}>{mT('currency.rule.title')}</MYazi>
            <Pressable testID="magaza-para-primeri-kapat" accessibilityRole="button" onPress={onKapat} hitSlop={8}>
              <MYazi renk={r.soluk} inter={[20, 'bold']}>×</MYazi>
            </Pressable>
          </View>
          {(
            [
              // R2 kısa etiket: `$` (h.34; şerit `currency.rule.strip` ile aynı ad).
              ['$', 'currency.p1x.value', 'currency.p1x.desc'],
              ['GOLD', 'currency.gold.value', 'currency.gold.desc'],
            ] as const
          ).map(([baslik, deger, aciklama]) => (
            <View key={baslik} style={[styles.bilgiKarti, { backgroundColor: r.kart, borderColor: r.cizgi }]}>
              <MYazi renk={r.soluk} rol="bolum">{baslik}</MYazi>
              <MYazi renk={r.metin} inter={[16, 'bold']}>{mT(deger)}</MYazi>
              <MYazi renk={r.soluk} inter={[12, 'regular']}>{mT(aciklama)}</MYazi>
            </View>
          ))}
          <View style={styles.yatay}>
            <MDugme
              testID="magaza-para-primeri-p1x"
              etiket={mT('currency.primer.cta.p1x')}
              murekkep={r.metin}
              cerceve={alfa(r.metin, 0.25)}
              style={styles.esnek}
              onPress={() => {
                onKapat();
                yolYurut('lfa', navigation as never);
              }}
            />
            <MDugme
              testID="magaza-para-primeri-gold"
              etiket={mT('currency.primer.cta.gold')}
              murekkep={r.vurguUstu}
              dolgu={r.brandCyan}
              style={styles.esnek}
              onPress={() => {
                onKapat();
                onGold();
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  govde: { gap: 12, paddingTop: 16, paddingBottom: 24 },
  esnek: { flex: 1 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kasa: { alignItems: 'center', gap: 6, paddingVertical: 16, borderRadius: 12, borderWidth: 1 },
  kural: { alignSelf: 'stretch', alignItems: 'center', paddingTop: 2, minHeight: 24, justifyContent: 'center' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.04)' },
  satirDugme: { paddingVertical: 8, minWidth: 84, borderRadius: 8 },
  sikkeler: { width: 46, height: 40, justifyContent: 'center' },
  sikke: { position: 'absolute', width: 40, height: 40, borderRadius: 20, borderWidth: 1 },
  sikkeHarf: { position: 'absolute', left: 13 },
  enIyi: { position: 'absolute', top: -7, right: 10, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  h2o: { gap: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  neDir: { gap: 8, paddingTop: 16 },
  perde: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sayfa: { gap: 12, padding: 16, paddingBottom: 32, borderTopLeftRadius: 16, borderTopRightRadius: 16, borderWidth: 1 },
  bilgiKarti: { gap: 4, padding: 12, borderRadius: 12, borderWidth: 1 },
});
