/**
 * DAILY RETURN sahnesi — iOS ebcd7751 `DailyReturnSceneView` (Blok 100 iskelet → Blok 115 tam).
 *
 * Anatomi iOS sırasıyla (tam ekran, loot box yok — 28 günün tamamı görünür):
 *   zemin derinlik + yıldız zemini (70 · 200 · altın)
 *   başlık: xmark · "◇ DAILY RETURN ◇" · "Today's Return"
 *   kaydırma: seri bölümü (rozet · RETURN STREAK · BEST · Z-11 parkur) → 28 günlük takvim
 *             → bugünün odak kartı (turuncu holo, "DAY N") → altbilgi (dönüş defteri ·
 *             Order satırı · şeffaflık)
 *   sabit CTA (iOS `ctaSection`): hata satırı + Tekrar Dene · CLAIM DAY N · KARAR 53
 *             `daily_return` duvarı · alındı hâli (mühür + söz · sayaç kapsülü · Highway
 *             Pass dürtmesi · CONTINUE / BACK TO THE MAT)
 *   üstte: toplama anı altın patlaması (1.4 sn, kilometre taşıyla yükselir)
 *
 * Kuşanılan doktrin RN'de yok → iOS `wornSet == nil` dalları (başlık "plain", defter
 * "chain/plain", doktrin satırı yok). Highway Pass dürtmesi yalnız SK kabuğunda: Classic
 * RN'de Highway Pass ekranı yok — gidilemeyen kapının dürtmesi olmaz (iOS 2026-08-12
 * "satılamayanın dürtmesi olmaz" kuralının aynası); orada tuş "BACK TO THE MAT" → LFA.
 * Bağlama sheet'i burada; bağlanınca ev yeniden okunur.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../../harf/Metin';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRenk } from '../../ekran/tema';
import { K } from '../../ekran/klasik';
import { his } from '../../kabuk/his';
import { fx } from '../../fx/fx';
import { SkOdulDuvari } from '../../hesap/SkOdulDuvari';
import { SkHesapBaglaSheet } from '../../hesap/SkHesapBaglaSheet';
import { SifirYasasi } from '../../sifir/sifir';
import { SezonIkon } from '../sezon/parcalar';
import { useSezonDeposu } from '../sezon/depo';
import { SEZON_ROTALARI } from '../sezon/rotalar';
import { Bas, Degrade, HoloCerceve, SeriRozeti, YildizZemin, Yazi, inter, mono } from '../ilerleme/ortak';
import { ZeroLaw, kadans, saat } from '../ilerleme/kurallar';
import { aksan } from '../lonca/kimlik';
import { ORDERS_ANAHTAR } from '../lonca/orders/useOrders';
import { ordersServisi } from '../lonca/servis/orders';
import type { OrderStandings } from '../lonca/servis/tipler';
import { EsyaIkonu } from '../salon/bilesenler/EsyaIkonu';
import { dT, dTf } from './dil';
import { GunlukDonusTakvimi } from './GunlukDonusTakvimi';
import { AltinPatlamasi } from './AltinPatlamasi';
import { donusHafizasi, orderYukumlulugu, parkurSatiri, passDurtmesi, patlamaSiddeti } from './kurallar';
import { useGunlukDonus } from '../../../store/gunlukDonusStore';
import { useFlagsStore } from '../../../store/flagsStore';
import { queryClient } from '../../../providers/QueryProvider';
import { donusBaglamaGerekli, donusToplanabilir } from '../../../services/gunlukDonus/gunlukDonus.service';

/** iOS Order standings tazelemesi (45 sn eşik, ucuz; gözlem yok). */
const ORDER_TAZELIK_MS = 45_000;

// ── Seri bölümü (kozmetik seri — ödül matematiğine girmez) ───────────────

const SeriBolumu: React.FC = () => {
  const r = useRenk();
  const seri = useGunlukDonus(d => d.home?.streak);
  const gun = useGunlukDonus(d => d.home?.today?.cycleDay);
  const toplam = useGunlukDonus(d => d.home?.track?.length);
  const cur = seri?.current ?? 0;
  const best = seri?.longest ?? 0;
  const parkur = parkurSatiri(cur, best, gun, toplam);
  return (
    <View style={s.seri}>
      {/* W8 — kazanılmamış işaret basılmaz: seri 0'da rozet YOK, yer tutucu düzeni korur. */}
      <View style={s.rozetYeri}>{cur > 0 ? <SeriRozeti seri={cur} boy={40} hale /> : null}</View>
      <View style={s.seriMetin}>
        <Text
          testID="gunluk-donus-seri"
          style={[mono(12, '900'), s.aralik1, { color: r('metin', K.white) }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          accessibilityLabel={ZeroLaw.daysVoice(cur, dT('a11y.noun.dayReturnStreak'))}
        >
          {cur > 0 ? dTf('daily.returnStreak.day', cur) : dTf('daily.returnStreak.zero', SifirYasasi.dayOne)}
        </Text>
        <Yazi
          rol="bolum"
          renk={r('altinMetin', K.lfaGold, 0.8)}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          accessibilityLabel={ZeroLaw.recordVoice(best, dT('a11y.noun.bestReturnStreak'))}
        >
          {dTf('daily.returnStreak.best', best > 0 ? String(best) : SifirYasasi.unmarked)}
        </Yazi>
        {parkur ? (
          <Text testID="gunluk-donus-parkur" style={[inter(10, 'medium'), { color: r('metin', K.white, 0.65) }]} numberOfLines={2}>
            {parkur}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

// ── Bugünün odak kartı ───────────────────────────────────────────────────

const OdakKarti: React.FC = () => {
  const r = useRenk();
  const bugun = useGunlukDonus(d => d.home?.today);
  const track = useGunlukDonus(d => d.home?.track);
  const yuva = bugun ? track?.find(t => t.day === bugun.cycleDay) : undefined;
  if (!bugun || !yuva) return null;
  const altin = r('altinMetin', K.lfaGold);
  // i18n:[K] — "+N GOLD" KANONİK BİRİM etiketi (iOS'ta da çevrilmez).
  const altinMetni = `+${yuva.gold} GOLD`;
  return (
    <View style={s.yatay20}>
      <HoloCerceve testID="gunluk-donus-odak" vurgu={r('amber', K.lfaAmber)} etiket={dTf('dailyReturn.chip.day', bugun.cycleDay)}>
        <View style={s.odak}>
          {yuva.items.length > 0 ? (
            <>
              <EsyaIkonu imageUrl={null} boy={44} />
              {yuva.gold > 0 ? <Text style={[mono(13, '900'), { color: altin }]}>{altinMetni}</Text> : null}
            </>
          ) : (
            <Text style={[mono(24, '900'), { color: altin }]}>{altinMetni}</Text>
          )}
        </View>
      </HoloCerceve>
    </View>
  );
};

// ── Altbilgi ─────────────────────────────────────────────────────────────

const Altbilgi: React.FC = () => {
  const r = useRenk();
  const n = useGunlukDonus(d => d.omurBoyuDonus);
  const seri = useGunlukDonus(d => d.home?.streak);
  // iOS `orderObligation`: standings İMPERATİF okunur (gözlem yok); veri yoksa satır gizli.
  const order = orderYukumlulugu(queryClient.getQueryData<OrderStandings>(ORDERS_ANAHTAR.standings));
  return (
    <View style={s.altbilgi}>
      <Text testID="gunluk-donus-defter" style={[inter(11, 'medium'), s.orta, { color: r('soluk', K.white60) }]}>
        {donusHafizasi(n, seri?.current ?? 0, seri?.longest ?? 0)}
      </Text>
      {order ? (
        <Text testID="gunluk-donus-order" style={[inter(10, 'semibold'), s.orta, { color: aksan(order.order, r('vurgu', K.cyan)) }]}>
          {order.metin}
        </Text>
      ) : null}
      {/* Şeffaflık satırı — deterministik tablo, sürpriz yok (guardrail). */}
      <Text style={[inter(10, 'regular'), s.orta, { color: r('solukIkincil', K.white40) }]}>{dT('daily.transparency')}</Text>
    </View>
  );
};

// ── Alındı hâli: sayaç · dürtme · dönüş tuşu ─────────────────────────────

/** Sayaç kapsülü — kadans kalan süreden (son 5 dk saniyelik); claimability sunucudan. */
const GeriSayim: React.FC = () => {
  const r = useRenk();
  const kalanSaniye = useGunlukDonus(d => d.kalanSaniye);
  useGunlukDonus(d => d.home?.today?.nextClaimAt);
  const [simdi, setSimdi] = useState(() => Date.now());
  const kalan = kalanSaniye(simdi);
  useEffect(() => {
    const z = setTimeout(() => setSimdi(Date.now()), kadans(kalan === undefined ? null : kalan) * 1000);
    return () => clearTimeout(z);
  }, [simdi, kalan]);
  return (
    <View style={[s.kapsul, { backgroundColor: r('metin', K.white, 0.06) }]}>
      <Text testID="gunluk-donus-sayac" style={[mono(12, '900'), s.aralik15, { color: r('altinMetin', K.lfaGold) }]} numberOfLines={1}>
        {kalan === undefined ? '' : saat(kalan)}
      </Text>
    </View>
  );
};

const PassDurtmesi: React.FC<{ ac: () => void }> = ({ ac }) => {
  const r = useRenk();
  // İmperatif okuma (iOS: HighwayPassViewModel GÖZLENMEZ); kök ısıtır.
  const model = passDurtmesi(useSezonDeposu.getState().ev);
  if (!model) return null;
  // Kuşanılan doktrin yok → iOS `?? brandAmber` (brandGold satılana kullanılmaz).
  const vurgu = r('amber', K.lfaAmber);
  return (
    <Pressable
      testID="gunluk-donus-durtme"
      accessibilityRole="button"
      onPress={ac}
      style={({ pressed }) => [s.durtme, { borderColor: r('amber', K.lfaAmber, 0.35), backgroundColor: r('metin', K.white, 0.05), transform: [{ scale: pressed ? 0.95 : 1 }] }]}
    >
      <SezonIkon ad={model.ikon} boy={13} renk={vurgu} />
      <View style={s.durtmeMetin}>
        <Yazi rol="satir" renk={r('amber', K.lfaAmber, 0.85)}>
          {model.alt}
        </Yazi>
        <Text style={[inter(11, 'semibold'), { color: r('metin', K.white, 0.9) }]}>{model.satir}</Text>
      </View>
      <SezonIkon ad="chevron.right" boy={11} renk={r('solukIkincil', K.white40)} />
    </Pressable>
  );
};

const AlindiSatiri: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  const sahneyiKapat = useGunlukDonus(d => d.sahneyiKapat);
  const claimable = useGunlukDonus(d => d.home?.today?.claimable === true);
  const git = (rota: string) => (navigation.navigate as (ad: string) => void)(rota);
  const skKabugu = useFlagsStore.getState().kabuk === 'sk';
  const durtmeVar = skKabugu && passDurtmesi(useSezonDeposu.getState().ev) !== undefined;
  // G5 — bir ekranın bir "şimdi bunu yap"ı olur: toplanabilirken bu tuş ikincil.
  const ikincil = claimable;
  const donZemini = ikincil ? 'transparent' : r('vurgu', K.cyan);
  return (
    <View style={s.alindiBlok}>
      <View style={s.alindi}>
        <SezonIkon ad="checkmark.seal.fill" boy={15} renk={r('vurgu', K.cyan)} />
        <Text style={[inter(13, 'semibold'), { color: r('metin', K.white, 0.85) }]}>{dT('daily.return.claimed')}</Text>
      </View>
      <GeriSayim />
      {skKabugu ? (
        <PassDurtmesi
          ac={() => {
            fx.eylem('step', 'light');
            sahneyiKapat();
            git(SEZON_ROTALARI.highwayPass);
          }}
        />
      ) : null}
      <Bas
        testID="gunluk-donus-don"
        hisTuru={null}
        onPress={() => {
          fx.eylem('step', 'light');
          sahneyiKapat();
          // Z-12 — dürtmesiz hâlde söz "mata dön"se varış LFA'dır.
          if (!durtmeVar) git('LFA');
        }}
        style={[
          s.don,
          { backgroundColor: donZemini, borderColor: r('vurgu', K.cyan, ikincil ? 0.55 : 0) },
        ]}
      >
        <Text style={[mono(14, '900'), s.aralik15, { color: ikincil ? r('vurgu', K.cyan) : r('vurguUstu', K.black) }]}>
          {durtmeVar ? dT('daily.return.cta.continue') : dT('daily.return.cta.backToMat')}
        </Text>
      </Bas>
    </View>
  );
};

// ── Sahne ────────────────────────────────────────────────────────────────

export const GunlukDonusSahnesi: React.FC = () => {
  const r = useRenk();
  const insets = useSafeAreaInsets();
  const sahneAcik = useGunlukDonus(d => d.sahneAcik);
  const bugun = useGunlukDonus(d => d.home?.today);
  const track = useGunlukDonus(d => d.home?.track);
  const justClaimedDay = useGunlukDonus(d => d.justClaimedDay);
  const claimedAt = useGunlukDonus(d => d.claimedAt);
  const hataMesaji = useGunlukDonus(d => d.hataMesaji);
  const tahsilEdiliyor = useGunlukDonus(d => d.tahsilEdiliyor);
  const hesapBaglaAcik = useGunlukDonus(d => d.hesapBaglaAcik);
  const claim = useGunlukDonus(d => d.claim);
  const fetch = useGunlukDonus(d => d.fetch);
  const sahneyiKapat = useGunlukDonus(d => d.sahneyiKapat);
  const hesapBaglaAc = useGunlukDonus(d => d.hesapBaglaAc);
  const hesapBaglaKapat = useGunlukDonus(d => d.hesapBaglaKapat);
  // YÜKÜMLÜLÜK — altbilgideki Order satırından önce standings tazelenir (iOS `onAppear`).
  useEffect(() => {
    if (!sahneAcik) return;
    queryClient
      .prefetchQuery({ queryKey: ORDERS_ANAHTAR.standings, queryFn: ordersServisi.standings, staleTime: ORDER_TAZELIK_MS })
      .catch(() => undefined);
  }, [sahneAcik]);
  if (!sahneAcik) return null;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={sahneyiKapat}>
      <View testID="gunluk-donus-sahne" style={[s.zemin, { backgroundColor: r('derinlik', K.black), paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <YildizZemin sayi={70} yukseklik={200} vurgu={r('kimlik', K.lfaGold)} />
        <View style={s.baslik}>
          <View style={s.ust}>
            {/* his:[YOK] — sahne kapatma; kapanış hissini `sahneyiKapat` çalar (iOS `dismissScene`). */}
            <Pressable
              testID="gunluk-donus-kapat"
              accessibilityRole="button"
              onPress={sahneyiKapat}
              style={({ pressed }) => [s.kapat, { backgroundColor: r('metin', K.white, 0.08), transform: [{ scale: pressed ? 0.95 : 1 }] }]}
            >
              <SezonIkon ad="xmark" boy={14} renk={r('metin', K.white, 0.7)} />
            </Pressable>
          </View>
          <Yazi rol="bolum" renk={r('kimlik', K.lfaGold)} style={s.orta}>
            {dT('daily.header.plain')}
          </Yazi>
          <Text testID="gunluk-donus-baslik" style={[inter(20, 'bold'), s.orta, { color: r('metin', K.white) }]}>
            {dT('daily.return.header.plain')}
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.kaydirma}>
          <SeriBolumu />
          {track ? (
            <View style={s.yatay20}>
              <GunlukDonusTakvimi track={track} justClaimedDay={justClaimedDay} />
            </View>
          ) : null}
          <OdakKarti />
          {/* HATA YERİNDE: claim hatası sabit CTA'nın hemen üstünde (kaydırma içinde kaybolmaz). */}
          <Altbilgi />
        </ScrollView>

        <View style={s.cta}>
          {hataMesaji ? (
            <View style={s.hata}>
              <Text style={[inter(11, 'medium'), s.orta, { color: r('zarar', K.white, 0.9) }]}>{hataMesaji}</Text>
              <Pressable
                testID="gunluk-donus-tekrar"
                accessibilityRole="button"
                onPress={() => {
                  his('light');
                  claim();
                }}
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
              >
                <Text style={[inter(12, 'bold'), { color: r('vurgu', K.cyan) }]}>{dT('daily.tryAgain')}</Text>
              </Pressable>
            </View>
          ) : null}
          {bugun ? (
            donusToplanabilir(bugun) ? (
              <Bas testID="gunluk-donus-claim" onPress={claim} disabled={tahsilEdiliyor} style={s.claim}>
                <Degrade renkler={[r('kimlik', K.lfaGold), r('amber', K.lfaAmber)]} kose={12} />
                {tahsilEdiliyor ? (
                  <ActivityIndicator color={r('vurguUstu', K.black)} />
                ) : (
                  <Text style={[mono(14, '900'), s.aralik15, { color: r('vurguUstu', K.black) }]}>
                    {dTf('daily.claimDay', bugun.cycleDay)}
                  </Text>
                )}
              </Bas>
            ) : donusBaglamaGerekli(bugun) ? (
              <SkOdulDuvari kaynak="daily_return" ac={hesapBaglaAc} />
            ) : (
              <AlindiSatiri />
            )
          ) : null}
        </View>

        {/* Toplama anı altın patlaması — tek atış; referans 1.8 sn sonra temizlenir → söküm. */}
        {claimedAt !== undefined && justClaimedDay !== undefined ? (
          <AltinPatlamasi key={claimedAt} siddet={patlamaSiddeti(justClaimedDay)} />
        ) : null}
      </View>
      <SkHesapBaglaSheet
        acik={hesapBaglaAcik}
        kapat={hesapBaglaKapat}
        baglandi={() => {
          hesapBaglaKapat();
          fetch().catch(() => undefined);
        }}
      />
    </Modal>
  );
};

const s = StyleSheet.create({
  zemin: { flex: 1 },
  baslik: { gap: 6 },
  ust: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 8 },
  kapat: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  kaydirma: { gap: 16, paddingTop: 8, paddingBottom: 16 },
  seri: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingTop: 6 },
  rozetYeri: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  seriMetin: { flex: 1, gap: 2 },
  yatay20: { paddingHorizontal: 20 },
  odak: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  altbilgi: { gap: 4, paddingHorizontal: 24, paddingTop: 4, alignItems: 'center' },
  cta: { gap: 8, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  hata: { alignItems: 'center', gap: 8, paddingHorizontal: 20 },
  orta: { textAlign: 'center' },
  claim: { alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 12, overflow: 'hidden' },
  aralik1: { letterSpacing: 1 },
  aralik15: { letterSpacing: 1.5 },
  alindiBlok: { gap: 8, alignItems: 'stretch' },
  alindi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  kapsul: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  durtme: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 12, borderWidth: 0.8 },
  durtmeMetin: { flex: 1, gap: 2 },
  don: { alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
});
