/**
 * Mağaza › Paketler (A-16) — iOS `PurchaseScreen.swift › PacksContent`:
 * Genesis Founder kartı · Starter Pack kartı · sunucu kataloğundan dinamik
 * paket kartları.
 *
 * Para yolu A-4'ün `useIAPController`ı (SALT KULLANILIR): gövde `PACK
 * {packProductId: <Google ürünü>}`, hüküm `teslimKarari`, söz A-4'ün.
 * Google kimlikleri SUNUCUDAN: Starter `starter_499` satırı, Genesis teklifi
 * (yalnız Apple kimliği taşır) katalogda `key` ile eşlenir; Google kimliği
 * olmayan paket Android'de satılamaz → dinamik rafta çizilmez.
 *
 * SAHİPLİK SUNUCUDAN (Server-3 `sk-play-paket`, RN-5): iOS "Owned"ı Apple
 *   yetki listesinden okur; Android'de tek kaynak kataloğun kullanıcıya özel
 *   `owned` alanıdır (paket artık Play'de consume edilmez, PLAY-PARA). Sahip
 *   olunan Starter ve raf paketi iOS gibi kalıcı "✓ Owned" çizer, düğme kapalı.
 *   Sunucu `ALREADY_OWNED` derse (eski cihaz/önbellek) katalog yeniden okunur.
 * ⚠ GERİ YÜKLE DÜĞMESİ YOK (ölçüldü): A-4 tek seferlik ürünler için bir
 *   geri yükleme işlevi dışarı açmıyor; ölü düğme çizilmez. A-4 bulgusu DURUM'da.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIAPController, type IAPOutcome } from '../../../hook/iap/useIAPController';
import { purchase } from '../../../services/caravan/caravan.service';
import { useTema } from '../../tema';
import { magazaDili, mT } from './dil';
import { MIkon } from './ikonlar';
import { MDugme, MDurumSatiri, MHediyeSeridi, MMagazaHazirDegil, MPaketSatiri, MYazi } from './bilesenler';
import {
  BASLANGIC_ANAHTARI,
  dinamikRaf,
  esyaSatiri,
  fiyatHazirMi,
  kalanSaniye,
  kurucuGoogleKimligi,
  miktarBicimi,
  paketIcerigi,
  paketIcerikSatiri,
  saatBicimi,
} from './kurallar';
import { alfa, MAGAZA_KIMLIK } from './renkler';
import type { KurucuTeklifi, PaketKatalogSatiri } from './sozlesme';
import { useKurucuTeklifi, usePaketKatalogu, useSahipOlunanEsyalar, useTeslimSonrasiTazele } from './veri';

/** iOS kart-içi teslim rozeti süresi (2,2 sn). */
const TOREN_MS = 2200;

export const PaketSekmesi: React.FC = () => {
  const r = useTema().renk;
  const katalogQ = usePaketKatalogu();
  const kurucuQ = useKurucuTeklifi();
  const sahip = useSahipOlunanEsyalar();
  const tazele = useTeslimSonrasiTazele();
  const katalog = useMemo<PaketKatalogSatiri[]>(
    () => (katalogQ.data?.durum === 'tamam' ? katalogQ.data.veri : []),
    [katalogQ.data],
  );
  const teklif: KurucuTeklifi | null = kurucuQ.data?.durum === 'tamam' ? kurucuQ.data.veri : null;
  const okunduguAn = kurucuQ.dataUpdatedAt;

  const baslangic = katalog.find(p => p.key === BASLANGIC_ANAHTARI);
  const kurucuGid = teklif?.available ? kurucuGoogleKimligi(teklif.pack?.key, katalog) : null;
  const raf = useMemo(() => dinamikRaf(katalog), [katalog]);
  const paketUrunleri = useMemo(
    () => [baslangic?.googleProductId, kurucuGid, ...raf.map(p => p.googleProductId)].filter((x): x is string => !!x),
    [baslangic, kurucuGid, raf],
  );

  const [teslim, setTeslim] = useState<string | null>(null);
  const zaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (zaman.current) clearTimeout(zaman.current);
  }, []);
  const onOutcome = (o: IAPOutcome) => {
    // Sunucu "zaten sende" dediyse katalog bayat: yeniden oku → "Owned" çizilir.
    if (o.kind === 'alreadyOwned') tazele();
    if (o.kind !== 'delivered') return;
    tazele();
    setTeslim(o.productId);
    if (zaman.current) clearTimeout(zaman.current);
    zaman.current = setTimeout(() => setTeslim(null), TOREN_MS);
  };

  const iap = useIAPController({
    productIds: paketUrunleri,
    backendItems: [],
    packProductIds: paketUrunleri,
    onBackendPurchase: purchase,
    onOutcome,
  });
  const fiyat = (gid: string | null | undefined) => (gid ? iap.storeProducts[gid]?.displayPrice ?? '' : '');

  return (
    <View style={styles.govde} testID="magaza-paketler">
      {katalogQ.data && katalogQ.data.durum !== 'tamam' ? (
        <MDurumSatiri
          testID="magaza-paket-durum"
          alarm
          metin={katalogQ.data.durum === 'offline' ? mT('sk.m3.durum.offline') : mT('offer.fault.storeNotReady')}
        />
      ) : null}

      {teklif?.available && teklif.pack ? (
        <KurucuKarti
          teklif={teklif}
          okunduguAn={okunduguAn}
          fiyat={fiyat(kurucuGid)}
          gid={kurucuGid}
          bekliyor={!!kurucuGid && iap.processingSku === kurucuGid}
          mesgul={iap.isProcessing}
          onAl={() => kurucuGid && iap.requestPurchase(kurucuGid)}
        />
      ) : null}

      {/* Starter Pack — iOS kartının metni; içerik ve Google ürünü sunucudan. */}
      <View testID="magaza-baslangic" style={[styles.kart, { borderColor: alfa(r.brandCyan, 0.2) }]}>
        <View style={styles.satirArasi}>
          <MYazi renk={r.brandCyan} inter={[16, 'black']}>{mT('purchase.starter.name')}</MYazi>
          <View style={[styles.rozet, { backgroundColor: alfa(r.brandCyan, 0.3) }]}>
            <MYazi renk={r.metin} inter={[10, 'semibold']}>{mT('purchase.starter.oneTime')}</MYazi>
          </View>
        </View>
        <MYazi renk={alfa(r.metin, 0.6)} inter={[12, 'regular']}>{mT('purchase.starter.blurb')}</MYazi>
        <MHediyeSeridi
          testID="magaza-baslangic-serit"
          kodlar={['ITM_001', 'REFINEMENT_BOOST_SCROLL', 'REFINEMENT_COPY_SCROLL']}
          vurgu={r.brandAmber}
          sahip={sahip}
        />
        <View style={styles.dikey8}>
          <MPaketSatiri metin={mT('purchase.starter.item1')} renk={r.brandCyan} />
          <MPaketSatiri metin={mT('purchase.starter.item2')} renk={r.brandAmber} />
          <MPaketSatiri metin={mT('purchase.starter.item3')} renk={r.brandAmber} />
          <MPaketSatiri metin={mT('purchase.starter.item4')} renk={r.brandCyan} />
        </View>
        <SatinAlDugmesi
          testID="magaza-baslangic-dugme"
          fiyat={fiyat(baslangic?.googleProductId)}
          sahip={!!baslangic?.owned}
          bekliyor={!!baslangic?.googleProductId && iap.processingSku === baslangic.googleProductId}
          mesgul={iap.isProcessing}
          onAl={() => baslangic?.googleProductId && iap.requestPurchase(baslangic.googleProductId)}
        />
        {teslim && teslim === baslangic?.googleProductId ? (
          <TeslimRozeti
            testID="magaza-baslangic-teslim"
            baslik={mT('purchase.starter.delivered.title')}
            alt={mT('purchase.starter.delivered.sub')}
            satir={paketIcerikSatiri(baslangic.gold, baslangic.itemsJson, magazaDili())}
          />
        ) : null}
      </View>

      {raf.map(p => (
        <DinamikKart
          key={p.key}
          paket={p}
          fiyat={fiyat(p.googleProductId)}
          sahip={p.owned === true}
          bekliyor={iap.processingSku === p.googleProductId}
          mesgul={iap.isProcessing}
          teslim={teslim === p.googleProductId}
          onAl={() => iap.requestPurchase(p.googleProductId)}
        />
      ))}
    </View>
  );
};

// ── Ortak satın alma düğmesi (amber, fiyat yalnız Play'den) ──────────────

const SatinAlDugmesi: React.FC<{
  testID: string;
  fiyat: string;
  /** Sunucu `owned` — iOS `starterOwned`/`packOwned`: kalıcı "✓ Owned", basılamaz. */
  sahip: boolean;
  bekliyor: boolean;
  mesgul: boolean;
  onAl: () => void;
}> = ({ testID, fiyat, sahip, bekliyor, mesgul, onAl }) => {
  const r = useTema().renk;
  const hazir = fiyatHazirMi(fiyat);
  if (sahip) {
    return (
      <MDugme
        testID={testID}
        etiket={mT('purchase.cta.owned')}
        ikon="checkmark.seal.fill"
        dolgu={alfa(r.brandCyan, 0.12)}
        cerceve={alfa(r.brandCyan, 0.35)}
        murekkep={r.brandCyan}
        kapali
        onPress={onAl}
      />
    );
  }
  return (
    <>
      <MDugme
        testID={testID}
        etiket={hazir ? fiyat : mT('purchase.cta.connecting')}
        dolgu={r.brandAmber}
        murekkep={r.vurguUstu}
        bekliyor={bekliyor}
        kapali={!hazir || mesgul}
        sonuk={!hazir}
        onPress={onAl}
      />
      {!hazir && !bekliyor ? <MMagazaHazirDegil testID={`${testID}-hazir-degil`} /> : null}
    </>
  );
};

const TeslimRozeti: React.FC<{ testID: string; baslik: string; alt: string; satir: string }> = ({ testID, baslik, alt, satir }) => {
  const r = useTema().renk;
  return (
    <View testID={testID} style={[styles.toren, { backgroundColor: alfa(r.zemin, 0.92), borderColor: r.brandAmber }]}>
      <MIkon ad="checkmark.seal.fill" boy={28} renk={r.brandAmber} />
      <MYazi renk={r.brandAmber} inter={[16, 'black']} ortala>{baslik}</MYazi>
      <MYazi renk={r.metin} inter={[12, 'medium']} ortala>{alt}</MYazi>
      {satir ? <MYazi renk={r.soluk} inter={[11, 'medium']} ortala>{satir}</MYazi> : null}
    </View>
  );
};

// ── Genesis Founder (iOS `founderPackCard`) ─────────────────────────────

const KurucuKarti: React.FC<{
  teklif: KurucuTeklifi;
  okunduguAn: number;
  fiyat: string;
  gid: string | null;
  bekliyor: boolean;
  mesgul: boolean;
  onAl: () => void;
}> = ({ teklif, okunduguAn, fiyat, gid, bekliyor, mesgul, onAl }) => {
  const r = useTema().renk;
  const pack = teklif.pack!;
  const [simdi, setSimdi] = useState(() => Date.now());
  // 1 Hz yalnız pencere varken (iOS Dalga 8: sayaç yaprakta, kart değil).
  useEffect(() => {
    if (!teklif.windowEndsAt) return undefined;
    const t = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(t);
  }, [teklif.windowEndsAt]);
  const kalan = kalanSaniye(teklif.windowEndsAt, teklif.serverNow, okunduguAn || Date.now(), simdi);
  // Süre dolduysa kart çekilir (iOS `founderWindowExpired`); sunucu da artık satmaz.
  if (kalan !== null && kalan <= 0) return null;
  const hazir = !!gid && fiyatHazirMi(fiyat);
  return (
    <View testID="magaza-kurucu" style={[styles.kart, { borderColor: alfa(MAGAZA_KIMLIK.kervanAltini, 0.35) }]}>
      <View style={styles.satirArasi}>
        <View style={styles.yatay}>
          <MIkon ad="crown.fill" boy={14} renk={MAGAZA_KIMLIK.kervanAltini} />
          <MYazi renk={MAGAZA_KIMLIK.kervanAltini} inter={[16, 'black']}>{pack.name.toUpperCase()}</MYazi>
        </View>
        <View style={[styles.rozet, { backgroundColor: alfa(r.brandAmber, 0.35) }]}>
          <MYazi renk={r.metin} inter={[10, 'semibold']}>{mT('purchase.founder.genesisOnly')}</MYazi>
        </View>
      </View>
      <MYazi renk={alfa(r.metin, 0.6)} inter={[12, 'regular']}>{pack.description ?? mT('purchase.founder.blurb')}</MYazi>
      <View style={styles.dikey8}>
        {pack.gold > 0 ? <MPaketSatiri metin={`${miktarBicimi(pack.gold, magazaDili())} Gold`} renk={r.brandAmber} /> : null}
        {paketIcerigi(pack.items).map(i => (
          <MPaketSatiri key={i.itemCode} metin={esyaSatiri(i)} renk={r.brandCyan} />
        ))}
      </View>
      {kalan !== null ? (
        <View testID="magaza-kurucu-sayac" style={styles.yatay}>
          <MIkon ad="hourglass" boy={10} renk={r.brandAmber} />
          {/* iOS da bu satırı çevirmeden basar ("ENDS IN …"). */}
          <MYazi renk={r.brandAmber} mono={[11, '900']}>{`ENDS IN ${saatBicimi(kalan)}`}</MYazi>
        </View>
      ) : null}
      <MDugme
        testID="magaza-kurucu-dugme"
        etiket={hazir ? fiyat : mT('purchase.founder.get')}
        dolgu={r.brandAmber}
        murekkep={r.vurguUstu}
        bekliyor={bekliyor}
        kapali={!hazir || mesgul}
        sonuk={!hazir}
        onPress={onAl}
      />
      {!hazir && !bekliyor ? <MMagazaHazirDegil testID="magaza-kurucu-hazir-degil" /> : null}
    </View>
  );
};

// ── Dinamik paket kartı (iOS `dynamicPackCard`) ─────────────────────────

const DinamikKart: React.FC<{
  paket: PaketKatalogSatiri;
  fiyat: string;
  sahip: boolean;
  bekliyor: boolean;
  mesgul: boolean;
  teslim: boolean;
  onAl: () => void;
}> = ({ paket, fiyat, sahip, bekliyor, mesgul, teslim, onAl }) => {
  const r = useTema().renk;
  const icerik = paketIcerikSatiri(paket.gold, paket.itemsJson, magazaDili());
  return (
    <View testID={`magaza-paket-${paket.key}`} style={[styles.kart, { borderColor: alfa(r.brandCyan, 0.2) }]}>
      <View style={styles.satirArasi}>
        <MYazi renk={r.brandCyan} inter={[16, 'black']}>{paket.name.toUpperCase()}</MYazi>
        <View style={[styles.rozet, { backgroundColor: alfa(r.brandCyan, 0.3) }]}>
          <MYazi renk={r.metin} inter={[10, 'semibold']}>{mT('purchase.starter.oneTime')}</MYazi>
        </View>
      </View>
      {paket.description ? <MYazi renk={alfa(r.metin, 0.6)} inter={[12, 'regular']}>{paket.description}</MYazi> : null}
      <View style={styles.dikey8}>
        {paket.gold > 0 ? <MPaketSatiri metin={`${miktarBicimi(paket.gold, magazaDili())} Gold`} renk={r.brandAmber} /> : null}
        {paketIcerigi(paket.itemsJson).map(i => (
          <MPaketSatiri key={i.itemCode} metin={esyaSatiri(i)} renk={r.brandCyan} />
        ))}
      </View>
      <SatinAlDugmesi testID={`magaza-paket-${paket.key}-dugme`} fiyat={fiyat} sahip={sahip} bekliyor={bekliyor} mesgul={mesgul} onAl={onAl} />
      {teslim ? (
        <TeslimRozeti
          testID={`magaza-paket-${paket.key}-teslim`}
          baslik={mT('purchase.founder.delivered', paket.name.toUpperCase())}
          // ERİŞİM ÜRÜNÜ ≠ İÇERİK ÜRÜNÜ (iOS 2026-08-10): içerik boşsa "hesabında açıldı".
          alt={icerik ? mT('purchase.pack.itemsAdded') : mT('purchase.pack.unlockedOnAccount')}
          satir={icerik}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  govde: { gap: 16, paddingTop: 16, paddingBottom: 24 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dikey8: { gap: 8 },
  rozet: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  kart: { gap: 12, padding: 16, borderRadius: 16, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.04)' },
  toren: { ...StyleSheet.absoluteFillObject, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 16 },
});
