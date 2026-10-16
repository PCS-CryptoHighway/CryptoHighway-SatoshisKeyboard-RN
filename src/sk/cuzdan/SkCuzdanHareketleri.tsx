/**
 * ACTIVITY kartı — M0 `frag.wallet` son bölümü (etiket + ⓘ `wallet.activity`, gövde hâl ya da
 * satırlar); DERSLER KARAR 115 S4, RN Blok 364. CH Profile › Wallet ekranının sonunda çizilir
 * (`WalletScreen`), iki kabukta da: liste oyuncunun gerçek defteridir. ⓘ (ve boş hâlin ⓘ kapısı)
 * yalnız SK kabuğunda (LfaCard emsali: Classic'te ⓘ katmanı yok).
 *
 * iOS 363 `SKUyanisCuzdanHareketleri` hizası (onay 67 §L L2; plan §0.3 rol kuralları):
 *   · başlık M0'daki ACTIVITY ETİKETİ: rol `etiket` (10 · BÜYÜK · geniş aralık), soluk — iOS
 *     `.etiket` «HAREKETLER»; söz Server ⓘ başlığı (tek kaynak "Activity" / «Hareketler», rol büyütür).
 *   · satır: etiket + parçalar `satirMetni`, zaman `etiket` soluk (iOS; ikincil ton yok).
 *   · boş (`[]`): DÖRT parça — `tray` glifi · başlık `satir` · sebep `satirMetni` soluk · kapı
 *     «Burada ne görünür ›» `satirMetni` vurgu, 44 pt → ⓘ `wallet.activity`. Söz iOS ONAY63 baytı.
 *   · okunamadı: sebep ayrı (iOS `SKCuzdanHatasi`) — hesap `sk.paket.hata.hesap` · 404 bayrak kapalı
 *     `sk.m3.durum.kapali` (orkestra D-2: bayrak listeyi de kapatır, kart Classic'te de var; bağlama
 *     sözü değil) · ulaşılamadı `sk.m3.durum.offline` · bekleniyor `sk.m3.durum.soruluyor`.
 *     Söz katalogdan; kod literali yalnız `DURUM_METNI` yedeği.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRenk, useSkIcinde } from '../ekran/tema';
import { K } from '../ekran/klasik';
import { OLCU } from '../kabuk/tema';
import { SkYazi } from '../kabuk/SkYazi';
import { skT } from '../kabuk/dil';
import { his } from '../kabuk/his';
import { SkIkon } from '../kabuk/SkIkon';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { SkBilgiKatalog } from '../bilgi/SkBilgiKatalog';
import { bilgiSayfasiAc } from '../bilgi/SkBilgiSayfasi';
import { paketT } from '../paket/dil';
import { cT } from './dil';
import { seciliParaDili } from '../para/sanalDolar';
import type { CuzdanHareketi } from '../paket/sozlesme';
import { hareketEtiketi, hareketParcalari, hareketPozitif, hareketZamani, useSkCuzdanHareketleri, type HareketDurumu } from './hareket';

const BILGI_KIMLIGI = 'wallet.activity';

/**
 * Tek satır hâl sözü — iOS `SKM3KokDurumu` sözleri: `sk.m3.durum.*` (kabuk) + `sk.paket.hata.hesap` (paket
 * kataloğu). 404 = `.kapali` «BU SUNUCUDA AÇIK DEĞİL» (orkestra D-2, KARAR 57 bir rol bir söz).
 */
const DURUM_METNI: Record<Exclude<HareketDurumu, 'var' | 'bos'>, () => string> = {
  soruluyor: () => skT('sk.m3.durum.soruluyor', 'CONNECTING…'),
  offline: () => skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'),
  hesap: () => paketT('sk.paket.hata.hesap', 'Connect your account with Apple or Google first.'),
  kapali: () => skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'),
};

/** Boş defter (Server `activity == []`) — iOS `emptyState` dört parçası; satır uydurulmaz, "yakında" yazılmaz. */
const BosHal: React.FC<{ sk: boolean; metin: string; soluk: string; vurgu: string }> = ({ sk, metin, soluk, vurgu }) => (
  <View testID="sk-cuzdan-hareket-bos" style={styles.bos}>
    <View testID="sk-cuzdan-hareket-bos-glif" style={styles.bosGlif} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SkIkon ad="tray" boy={OLCU.bilgiCapi} renk={soluk} />
    </View>
    <View style={styles.bosGovde}>
      <SkYazi testID="sk-cuzdan-hareket-bos-baslik" rol="satir" renk={metin} tekSatir>
        {cT('cuzdan.hareket.bos.baslik')}
      </SkYazi>
      <SkYazi testID="sk-cuzdan-hareket-bos-sebep" rol="satirMetni" renk={soluk}>
        {cT('cuzdan.hareket.bos')}
      </SkYazi>
      {sk ? (
        <Pressable
          testID="sk-cuzdan-hareket-bos-kapi"
          accessibilityRole="button"
          onPress={() => {
            his('light');
            bilgiSayfasiAc({ kimlik: BILGI_KIMLIGI, canli: [] });
          }}
          style={styles.kapi}
        >
          <SkYazi testID="sk-cuzdan-hareket-bos-kapi-metni" rol="satirMetni" renk={vurgu} tekSatir>
            {cT('cuzdan.hareket.bos.kapi')}
          </SkYazi>
        </Pressable>
      ) : null}
    </View>
  </View>
);

const Satir: React.FC<{ hareket: CuzdanHareketi; metin: string; veri: string; soluk: string; zaman: string; cizgi: string }> = ({ hareket, metin, veri, soluk, zaman, cizgi }) => {
  const dil = seciliParaDili();
  const parcalar = hareketParcalari(hareket, dil);
  return (
    <View style={[styles.satir, { borderTopColor: cizgi }]}>
      <View style={styles.satirUstu}>
        <SkYazi testID="sk-cuzdan-hareket-etiket" rol="satirMetni" renk={metin} tekSatir style={styles.etiket}>
          {hareketEtiketi(hareket.kind)}
        </SkYazi>
        {parcalar.length > 0 ? (
          <SkYazi testID="sk-cuzdan-hareket-parca" rol="satirMetni" renk={hareketPozitif(hareket) ? veri : soluk} mono tekSatir>
            {parcalar.join(' · ')}
          </SkYazi>
        ) : null}
      </View>
      <SkYazi testID="sk-cuzdan-hareket-zaman" rol="etiket" renk={zaman} mono tekSatir>
        {hareketZamani(hareket.createdAt)}
      </SkYazi>
    </View>
  );
};

export const SkCuzdanHareketleri: React.FC = () => {
  const r = useRenk();
  const sk = useSkIcinde();
  const { durum, hareketler } = useSkCuzdanHareketleri();
  const renk = {
    kart: r('kart', K.aFFFFFF_05),
    cizgi: r('cizgi', K.aFFFFFF_08),
    metin: r('metin', K.white),
    veri: r('veri', K.h2DD4A8),
    soluk: r('soluk', K.aFFFFFF_50),
    vurgu: r('vurgu', K.cyan),
  };
  const baslik = SkBilgiKatalog.sayfa(BILGI_KIMLIGI)?.baslik ?? 'Activity';
  return (
    <View testID="sk-cuzdan-hareketler" style={[styles.kart, { backgroundColor: renk.kart, borderColor: renk.cizgi }]}>
      <View style={styles.baslikSatiri}>
        <SkYazi testID="sk-cuzdan-hareket-baslik" rol="etiket" renk={renk.soluk} tekSatir>
          {baslik}
        </SkYazi>
        {sk ? <SkBilgiDugmesi kimlik={BILGI_KIMLIGI} /> : null}
      </View>
      {durum === 'var' ? (
        hareketler.map((h, i) => (
          <Satir key={`${h.createdAt}-${h.kind}-${i}`} hareket={h} metin={renk.metin} veri={renk.veri} soluk={renk.soluk} zaman={renk.soluk} cizgi={renk.cizgi} />
        ))
      ) : durum === 'bos' ? (
        <BosHal sk={sk} metin={renk.metin} soluk={renk.soluk} vurgu={renk.vurgu} />
      ) : (
        <SkYazi testID="sk-cuzdan-hareket-durum" rol="satirMetni" renk={renk.soluk}>
          {DURUM_METNI[durum]()}
        </SkYazi>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  kart: { gap: 8, padding: OLCU.kartIcBosluk, borderRadius: OLCU.kartKosesi, borderWidth: 1, marginBottom: 12 },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir: { gap: 2, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth },
  satirUstu: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  etiket: { flex: 1 },
  bos: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bosGlif: { paddingTop: 1 },
  bosGovde: { flex: 1, gap: 2 },
  kapi: { minHeight: OLCU.hedef, justifyContent: 'center', alignSelf: 'flex-start' },
});
