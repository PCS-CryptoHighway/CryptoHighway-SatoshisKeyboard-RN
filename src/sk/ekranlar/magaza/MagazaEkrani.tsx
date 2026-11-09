/**
 * MAĞAZA (A-16) — iOS `View/Main/Purchase/PurchaseScreen.swift` (`origin/sk`
 * @ 4e6228de) Android ikizi. Üç yolun ortak ekranı: `purchaseSubscriptions`
 * (sekme abonelik) · `purchaseGold` (gold) · `packs` (paketler).
 *
 * Gövde (iOS sırasıyla): PREMIUM şeridi + ⓘ rehber · VIP kartı (yalnız sunucu
 * açıksa) · ekonomi sözleşmesi satırı · sekme çubuğu · sekme içeriği ·
 * dipnot (sekmeye göre yenileme/tek seferlik cümlesi) + Terms · Privacy.
 *
 * Para yolu A-4'ün kancalarındadır; bu ekran yalnız çizer ve yönlendirir.
 * Sekme içerikleri AYRI ağaçtır: aynı anda yalnız biri bağlıdır, yani aynı
 * anda tek `useIAP` dinleyicisi vardır.
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { yolYurut } from '../../kabuk/yol';
import { magazaDili, mT } from './dil';
import { MIkon } from './ikonlar';
import { useDokunmaPayi } from '../../../hook/useDokunmaPayi';
import { MYazi } from './bilesenler';
import { kisaSayi, sekmeCoz, vipIlerleme, type MagazaSekmesi } from './kurallar';
import { alfa } from './renkler';
import { AbonelikSekmesi } from './AbonelikSekmesi';
import { GoldSekmesi } from './GoldSekmesi';
import { PaketSekmesi } from './PaketSekmesi';
import { RehberModali } from './RehberModali';
import { useVipDurumu } from './veri';
import type { VipDurumu } from './sozlesme';
import { SifirYasasi } from '../../sifir/sifir';

const SEKME_ANAHTARI: Record<MagazaSekmesi, string> = {
  subscriptions: 'purchase.tab.subscriptions',
  gold: 'purchase.tab.gold',
  packs: 'purchase.tab.packs',
};

export const MagazaEkrani: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const insets = useSafeAreaInsets();
  const geriPayi = useDokunmaPayi(); // X94b: 10 pt ‹ → 44 dp alan (kardeşler OLCU.hedef)
  const navigation = useNavigation();
  const params = useRoute().params as { sekme?: string } | undefined;
  const [sekme, setSekme] = useState<MagazaSekmesi>(() => sekmeCoz(params?.sekme));
  const [rehber, setRehber] = useState(false);
  const vip = useVipDurumu();

  return (
    <View testID="magaza-ekrani" style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      {/* HUD şeridi: geri · ✦ PREMIUM · ⓘ (iOS HeaderView + "PREMIUM" şeridi). */}
      <View style={[styles.serit, { borderBottomColor: r.cizgi }]}>
        <Pressable
          testID="magaza-geri"
          accessibilityRole="button"
          hitSlop={geriPayi.hitSlop ?? 8}
          onLayout={geriPayi.onLayout}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={[styles.geri, geriPayi.ustte]}
        >
          <MYazi renk={r.metin} rol="bolum">‹</MYazi>
        </Pressable>
        <MIkon ad="sparkles" boy={13} renk={r.brandCyan} />
        <MYazi renk={r.brandCyan} rol="bolum" style={styles.esnek}>PREMIUM</MYazi>
        <Pressable
          testID="magaza-rehber-ac"
          accessibilityRole="button"
          accessibilityLabel={mT('purchase.guide.a11y')}
          hitSlop={8}
          onPress={() => {
            his('light');
            setRehber(true);
          }}
        >
          <MIkon ad="info.circle" boy={16} renk={alfa(r.brandCyan, 0.75)} />
        </Pressable>
      </View>

      {vip?.available ? <VipKarti durum={vip} onPress={() => yolYurut('vip', navigation as never)} /> : null}

      {/* EKONOMİNİN SÖZLEŞMESİ — kararın verildiği yerde (iOS TALEP-44 #18). */}
      <MYazi testID="magaza-ekonomi-sozlesmesi" renk={r.solukIkincil} rol="mantra" ortala style={styles.sozlesme}>
        {mT('purchase.economy.contract')}
      </MYazi>

      <View style={styles.sekmeler}>
        {(Object.keys(SEKME_ANAHTARI) as MagazaSekmesi[]).map(s => {
          const secili = s === sekme;
          return (
            <Pressable
              key={s}
              testID={`magaza-sekme-${s}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: secili }}
              onPress={() => {
                his('light');
                setSekme(s);
              }}
              style={[styles.sekme, secili ? { backgroundColor: alfa(r.brandCyan, 0.25) } : null]}
            >
              <MYazi renk={secili ? r.brandCyan : alfa(r.metin, 0.4)} inter={[12, 'semibold']}>{mT(SEKME_ANAHTARI[s])}</MYazi>
            </Pressable>
          );
        })}
      </View>

      <ScrollView style={styles.esnek} contentContainerStyle={styles.icerik} showsVerticalScrollIndicator={false}>
        {sekme === 'subscriptions' ? <AbonelikSekmesi /> : null}
        {sekme === 'gold' ? <GoldSekmesi onSekme={setSekme} /> : null}
        {sekme === 'packs' ? <PaketSekmesi /> : null}
      </ScrollView>

      {/* Dipnot SEKMEYE GÖRE ayrışır (iOS 2026-09-14): tek seferlik ürüne "aylık yenilenir" denmez. */}
      <View style={[styles.dipnot, { paddingBottom: 8 + insets.bottom }]}>
        <MYazi testID="magaza-dipnot" renk={r.solukIkincil} inter={[10, 'regular']} ortala>
          {mT(sekme === 'subscriptions' ? 'purchase.legal.autorenew' : 'purchase.legal.onetime')}
        </MYazi>
        <View style={styles.yasal}>
          <Pressable testID="magaza-kosullar" accessibilityRole="link" onPress={() => { his('light'); yolYurut('termsOfUse', navigation as never); }} hitSlop={8}>
            <MYazi renk={r.brandCyan} inter={[10, 'semibold']}>{mT('purchase.legal.terms')}</MYazi>
          </Pressable>
          <MYazi renk={r.solukIkincil} inter={[10, 'regular']}>·</MYazi>
          <Pressable testID="magaza-gizlilik" accessibilityRole="link" onPress={() => { his('light'); yolYurut('privacyPolicy', navigation as never); }} hitSlop={8}>
            <MYazi renk={r.brandCyan} inter={[10, 'semibold']}>{mT('purchase.legal.privacy')}</MYazi>
          </Pressable>
        </View>
      </View>

      <RehberModali acik={rehber} onKapat={() => setRehber(false)} />
    </View>
  );
};

/** iOS `vipStatusCard` — kozmetik/statü; dokununca VIP yolu (pay-to-win yok). */
const VipKarti: React.FC<{ durum: VipDurumu; onPress: () => void }> = ({ durum, onPress }) => {
  const r = useTema().renk;
  const renk = durum.color && /^#?[0-9A-Fa-f]{6}$/.test(durum.color) ? `#${durum.color.replace('#', '')}` : r.menekse;
  const sonraki = durum.nextTier;
  const omur = durum.lifetimePoints ?? 0;
  return (
    <Pressable
      testID="magaza-vip"
      accessibilityRole="button"
      onPress={() => {
        his('light');
        onPress();
      }}
      style={[styles.vip, { backgroundColor: alfa(renk, 0.1), borderColor: alfa(renk, 0.35) }]}
    >
      <View style={[styles.vipTac, { backgroundColor: alfa(renk, 0.16) }]}>
        <MIkon ad="crown.fill" boy={16} renk={renk} />
      </View>
      <View style={styles.esnek}>
        <View style={styles.yatay}>
          <MYazi renk={renk} mono={[12, '900']}>{durum.tierName ?? 'Standard'}</MYazi>
          {durum.activePerksEnabled ? (
            <MYazi renk={r.kazanc} mono={[7, '900']}>{mT('purchase.vip.active')}</MYazi>
          ) : null}
        </View>
        {sonraki ? (
          <>
            <View style={[styles.cubuk, { backgroundColor: r.girdi }]}>
              <View style={[styles.dolum, { backgroundColor: renk, width: `${vipIlerleme(durum.pointsIntoTier, durum.pointsForNextTier) * 100}%` }]} />
            </View>
            {/* ZERO LAW — "0 pts to X" basılmaz. */}
            <MYazi renk={r.solukIkincil} mono={[8, '700']}>
              {sonraki.pointsNeeded > 0
                ? mT('purchase.vip.ptsTo', kisaSayi(sonraki.pointsNeeded, magazaDili()), sonraki.name)
                : mT('purchase.vip.ready', sonraki.name.toUpperCase())}
            </MYazi>
          </>
        ) : (
          <MYazi renk={r.solukIkincil} mono={[8, '700']}>
            {omur > 0 ? mT('purchase.vip.lifetimeMax', kisaSayi(omur, magazaDili())) : mT('purchase.vip.lifetimeNone', SifirYasasi.notYet)}
          </MYazi>
        )}
      </View>
      <MIkon ad="chevron.right" boy={12} renk={alfa(renk, 0.6)} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  esnek: { flex: 1 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  serit: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  geri: { paddingRight: 6 },
  sozlesme: { paddingHorizontal: 16, paddingTop: 8 },
  sekmeler: { flexDirection: 'row', marginHorizontal: 16, marginTop: 12, padding: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.06)' },
  sekme: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999 },
  icerik: { paddingHorizontal: 16 },
  dipnot: { paddingHorizontal: 24, paddingTop: 8, gap: 4, backgroundColor: 'rgba(0,0,0,0.45)' },
  yasal: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  vip: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginTop: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  vipTac: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  cubuk: { width: 150, height: 4, borderRadius: 2, overflow: 'hidden', marginVertical: 2 },
  dolum: { height: 4, borderRadius: 2 },
});
