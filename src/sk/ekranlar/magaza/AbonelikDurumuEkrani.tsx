/**
 * ÜYELİK DURUMU (A-16) — iOS `View/Main/Profile/ProfileSubViews/SubscriptionStatus.swift`.
 * Yol: `subscriptionStatus` (çekmece MEMBERSHIP).
 *
 * Veri: `GET /subscriptions/active` (A-4'ün servis işlevi, salt kullanılır).
 * Üç hâl ayrı çizilir: yükleniyor · aktif kart · abonelik yok kartı; okuma
 * düşerse hata satırı (iOS `errorMessage`). Bu ekran satın alma YAPMAZ —
 * "planları gör" mağazanın abonelik sekmesine gider.
 *
 * Android farkları (ölçüldü, uydurulmadı):
 *  - Kuşanılan doktrin (`identityAmbienceLine`) RN'de yok → iOS'un worn=nil
 *    nötr hâli: `PatronTenureBadge` çizilmez, hero `tierAncient` aksanlı.
 *  - "Aboneliği yönet" Google Play'in abonelik sayfasını açar (A-4
 *    `openSubscriptionManagement` ile aynı adres; iOS'ta Apple'ınki).
 */
import React from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { getUserActiveSubscription } from '../../../services/subscription/subscription.service';
import type { UserSubscription } from '../../../services/subscription/subscription.types';
import { useAuthStore } from '../../../store/authStore';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { mT, magazaDili } from './dil';
import { MIkon } from './ikonlar';
import { useDokunmaPayi } from '../../../hook/useDokunmaPayi';
import { MDugme, MYazi } from './bilesenler';
import { erkenDestekciMi, isoTarih, tarihEtiketi } from './kurallar';
import { alfa, MAGAZA_KIMLIK } from './renkler';

/** Google Play abonelik yönetimi (A-4 `useSubscriptionController.openSubscriptionManagement` ile aynı). */
export const PLAY_ABONELIKLER = 'https://play.google.com/store/account/subscriptions';

export const AbonelikDurumuEkrani: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const insets = useSafeAreaInsets();
  const geriPayi = useDokunmaPayi(); // X94b: 10 pt ‹ → 44 dp alan (kardeşler OLCU.hedef)
  const navigation = useNavigation();
  const uid = useAuthStore(s => s.user?.uid);
  const q = useQuery({
    queryKey: ['sk-magaza', 'abonelik', uid],
    queryFn: getUserActiveSubscription,
    enabled: !!uid,
    retry: false,
  });
  const abonelik = q.data ?? null;
  const aktif = !!abonelik && abonelik.status === 'ACTIVE';

  return (
    <View testID="abonelik-durumu" style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      <View style={[styles.baslikCubugu, { borderBottomColor: r.cizgi }]}>
        <Pressable
          testID="abonelik-durumu-geri"
          accessibilityRole="button"
          hitSlop={geriPayi.hitSlop ?? 8}
          onLayout={geriPayi.onLayout}
          style={geriPayi.ustte}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
        >
          <MYazi renk={r.metin} rol="bolum">‹</MYazi>
        </Pressable>
        <MYazi renk={r.metin} rol="bolum">{mT('page.subscription')}</MYazi>
      </View>
      <ScrollView contentContainerStyle={[styles.icerik, { paddingBottom: 32 + insets.bottom }]}>
        <MYazi renk={r.metin} inter={[20, 'bold']}>{mT('page.subscription')}</MYazi>
        {q.isLoading ? (
          <ActivityIndicator testID="abonelik-durumu-yukleniyor" color={r.brandCyan} style={styles.yukleniyor} />
        ) : aktif ? (
          <AktifKart abonelik={abonelik!} />
        ) : (
          <AbonelikYokKarti
            onPlanlar={() => yolYurut('purchaseSubscriptions', navigation as never)}
            onKarsilastir={() => yolYurut('tutorials', navigation as never)}
          />
        )}
        {q.isError ? (
          <MYazi testID="abonelik-durumu-hata" renk={MAGAZA_KIMLIK.statusAlarm} inter={[13, 'medium']}>
            {mT('sk.m3.durum.offline')}
          </MYazi>
        ) : null}
      </ScrollView>
    </View>
  );
};

const AktifKart: React.FC<{ abonelik: UserSubscription }> = ({ abonelik }) => {
  const r = useTema().renk;
  const erken = erkenDestekciMi(abonelik);
  const bitis = isoTarih(abonelik.expiresAt);
  const tarih = bitis
    ? new Intl.DateTimeFormat(magazaDili() === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(bitis)
    : null;
  return (
    <View testID="abonelik-durumu-aktif" style={[styles.kart, { backgroundColor: alfa(r.metin, 0.05), borderColor: alfa(r.brandCyan, 0.2) }]}>
      <View style={styles.yatay}>
        <MIkon ad="crown.fill" boy={24} renk={r.altinMetin} />
        <View style={styles.esnek}>
          <MYazi renk={r.metin} inter={[16, 'bold']}>{abonelik.subscriptionPlan?.name ?? 'Premium'}</MYazi>
          <MYazi renk={r.brandCyan} inter={[13, 'medium']}>{erken ? mT('subs.activeEarly') : mT('subs.active')}</MYazi>
        </View>
      </View>
      <View style={[styles.cizgi, { backgroundColor: alfa(r.metin, 0.1) }]} />
      {erken ? (
        // Erken destekçi hediyesi: işlem yok, bitiş yok, yenileme yok → ömür boyu açıklaması.
        <View testID="abonelik-durumu-omur" style={[styles.omur, { backgroundColor: alfa(MAGAZA_KIMLIK.brandGold, 0.06), borderColor: alfa(MAGAZA_KIMLIK.brandGold, 0.2) }]}>
          <MYazi renk={r.altinMetin} rol="satir">{mT('subs.foundingSupporter')}</MYazi>
          <View style={styles.yatayUst}>
            <MIkon ad="infinity" boy={13} renk={r.altinMetin} />
            <View style={styles.esnek}>
              <MYazi renk={r.metin} inter={[14, 'bold']}>{mT('subs.lifetime.title')}</MYazi>
              <MYazi renk={r.soluk} inter={[12, 'regular']}>{mT('subs.lifetime.body')}</MYazi>
            </View>
          </View>
        </View>
      ) : (
        <>
          {tarih ? (
            // Yenileme açıkken tarih BİTİŞ değil SONRAKİ TAHSİLAT (iOS 2026-08-20).
            <View testID="abonelik-durumu-tarih" style={styles.satirArasi}>
              <MYazi renk={alfa(r.metin, 0.6)} inter={[14, 'medium']}>{mT(tarihEtiketi(abonelik.isAutoRenewing))}</MYazi>
              <MYazi renk={r.metin} inter={[14, 'bold']}>{tarih}</MYazi>
            </View>
          ) : null}
          <View style={styles.satirArasi}>
            <MYazi renk={alfa(r.metin, 0.6)} inter={[14, 'medium']}>{mT('subs.autoRenew')}</MYazi>
            <MYazi renk={abonelik.isAutoRenewing ? r.brandCyan : alfa(r.metin, 0.5)} inter={[14, 'bold']}>
              {abonelik.isAutoRenewing ? mT('subs.autoRenew.on') : mT('subs.autoRenew.off')}
            </MYazi>
          </View>
          <MDugme
            testID="abonelik-durumu-yonet"
            hisTuru="medium"
            etiket={mT('subs.manage')}
            ikon="gearshape"
            dolgu={alfa(r.brandCyan, 0.15)}
            murekkep={r.metin}
            onPress={() => {
              Linking.openURL(PLAY_ABONELIKLER).catch(() => undefined);
            }}
          />
        </>
      )}
    </View>
  );
};

const AbonelikYokKarti: React.FC<{ onPlanlar: () => void; onKarsilastir: () => void }> = ({ onPlanlar, onKarsilastir }) => {
  const r = useTema().renk;
  const vurgu = MAGAZA_KIMLIK.tierAncient;
  // iOS önizleme renkleri (bu kart, mağaza kartlarından AYRI bir paletle çizilir).
  const onizleme: Array<[string, string]> = [
    ['Basic', r.soluk],
    ['Premium', '#60A5FA'],
    ['Pro', MAGAZA_KIMLIK.tierAncient],
    ['Ultimate', r.zarar],
  ];
  return (
    <View testID="abonelik-durumu-yok" style={[styles.kart, styles.ortala, { backgroundColor: alfa(r.metin, 0.05), borderColor: alfa(r.metin, 0.08) }]}>
      <View style={styles.hero}>
        <View style={[styles.halka, styles.halka120, { borderColor: alfa(vurgu, 0.18) }]} />
        <View style={[styles.halka, styles.halka86, { borderColor: alfa(vurgu, 0.3) }]} />
        <View style={[styles.halka, styles.halka80, { backgroundColor: alfa(vurgu, 0.2) }]} />
        <MIkon ad="crown.fill" boy={32} renk={MAGAZA_KIMLIK.brandGold} />
      </View>
      <MYazi renk={vurgu} rol="bolum">{mT('subs.upgrade.eyebrow')}</MYazi>
      <MYazi renk={r.metin} inter={[16, 'bold']}>{mT('subs.upgrade.title')}</MYazi>
      <MYazi renk={r.soluk} inter={[12, 'regular']} ortala>{mT('subs.upgrade.body')}</MYazi>
      <View style={styles.onizleme}>
        {onizleme.map(([ad, renk]) => (
          <View key={ad} style={styles.onizlemeHucre}>
            <View style={[styles.onizlemeDaire, { backgroundColor: alfa(renk, 0.2) }]}>
              <MYazi renk={renk} inter={[13, 'black']}>{ad.charAt(0)}</MYazi>
            </View>
            <MYazi renk={renk} inter={[9, 'bold']}>{ad}</MYazi>
          </View>
        ))}
      </View>
      <View style={styles.yatay}>
        <MIkon ad="checkmark.shield.fill" boy={11} renk={r.brandCyan} />
        <MYazi renk={r.soluk} inter={[10, 'medium']}>{mT('subs.p1xRule')}</MYazi>
      </View>
      <MDugme testID="abonelik-durumu-planlar" hisTuru="medium" etiket={mT('subs.viewPlans')} dolgu={vurgu} murekkep={MAGAZA_KIMLIK.inkOnGold} onPress={onPlanlar} style={styles.tamGenislik} />
      <Pressable testID="abonelik-durumu-karsilastir" accessibilityRole="button" onPress={() => { his('secim'); onKarsilastir(); }} style={styles.yatay} hitSlop={8}>
        <MIkon ad="book.closed.fill" boy={11} renk={alfa(r.metin, 0.7)} />
        <MYazi renk={alfa(r.metin, 0.7)} inter={[12, 'semibold']}>{mT('subs.compare')}</MYazi>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  esnek: { flex: 1 },
  baslikCubugu: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  icerik: { padding: 16, gap: 16 },
  yukleniyor: { marginTop: 40 },
  kart: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 16 },
  ortala: { alignItems: 'center', gap: 12 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  yatayUst: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  satirArasi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cizgi: { height: StyleSheet.hairlineWidth },
  omur: { gap: 6, padding: 12, borderRadius: 12, borderWidth: 1 },
  hero: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  halka: { position: 'absolute', borderRadius: 999, borderWidth: 1 },
  halka120: { width: 120, height: 120 },
  halka86: { width: 86, height: 86 },
  halka80: { width: 80, height: 80, borderWidth: 0 },
  onizleme: { flexDirection: 'row', alignSelf: 'stretch' },
  onizlemeHucre: { flex: 1, alignItems: 'center', gap: 4 },
  onizlemeDaire: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tamGenislik: { alignSelf: 'stretch' },
});
