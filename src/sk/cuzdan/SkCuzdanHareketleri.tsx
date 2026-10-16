/**
 * ACTIVITY kartı — M0 `frag.wallet` son bölümü (başlık + ⓘ `wallet.activity`, gövde tek satır
 * hâl ya da satırlar); DERSLER KARAR 115 S4, RN Blok 364. CH Profile › Wallet ekranının sonunda
 * çizilir (`WalletScreen`), iki kabukta da: liste oyuncunun gerçek defteridir. ⓘ yalnız SK
 * kabuğunda (LfaCard emsali: Classic'te ⓘ katmanı yok).
 *
 * Rol kuralları (plan §0.3): başlık `kartBasligi` + ⓘ (`SkBosKokKarti` ile aynı satır), hâl ve
 * satır metni `satirMetni`, zaman `bilgi`; hâl sözü kabuk kataloğundan (`sk.m3.durum.*`:
 * CONNECTING… · OFFLINE · NOT CONNECTED · EMPTY · NO ENTRIES YET), kod literali yok. Başlık
 * Server'ın ⓘ başlığıdır (tek kaynak: "Activity" / «Hareketler»).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRenk, useSkIcinde } from '../ekran/tema';
import { K } from '../ekran/klasik';
import { OLCU } from '../kabuk/tema';
import { SkYazi } from '../kabuk/SkYazi';
import { skT } from '../kabuk/dil';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { SkBilgiKatalog } from '../bilgi/SkBilgiKatalog';
import { seciliParaDili } from '../para/sanalDolar';
import type { CuzdanHareketi } from '../paket/sozlesme';
import { hareketEtiketi, hareketParcalari, hareketPozitif, hareketZamani, useSkCuzdanHareketleri, type HareketDurumu } from './hareket';

const BILGI_KIMLIGI = 'wallet.activity';

/** iOS `SKM3KokDurumu` sözleri — `SkBosKokKarti` ile aynı anahtarlar (rol kuralı: aynı hâl, aynı söz). */
const DURUM_METNI: Record<Exclude<HareketDurumu, 'var'>, [string, string]> = {
  soruluyor: ['sk.m3.durum.soruluyor', 'CONNECTING…'],
  offline: ['sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'],
  bos: ['sk.m3.durum.bos', 'EMPTY · NO ENTRIES YET'],
};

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
      <SkYazi testID="sk-cuzdan-hareket-zaman" rol="bilgi" renk={zaman} mono tekSatir>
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
    zaman: r('solukIkincil', K.aFFFFFF_40),
  };
  const baslik = SkBilgiKatalog.sayfa(BILGI_KIMLIGI)?.baslik ?? 'Activity';
  return (
    <View testID="sk-cuzdan-hareketler" style={[styles.kart, { backgroundColor: renk.kart, borderColor: renk.cizgi }]}>
      <View style={styles.baslikSatiri}>
        <SkYazi testID="sk-cuzdan-hareket-baslik" rol="kartBasligi" renk={renk.metin} tekSatir>
          {baslik}
        </SkYazi>
        {sk ? <SkBilgiDugmesi kimlik={BILGI_KIMLIGI} /> : null}
      </View>
      {durum === 'var' ? (
        hareketler.map((h, i) => (
          <Satir key={`${h.createdAt}-${h.kind}-${i}`} hareket={h} metin={renk.metin} veri={renk.veri} soluk={renk.soluk} zaman={renk.zaman} cizgi={renk.cizgi} />
        ))
      ) : (
        <SkYazi testID="sk-cuzdan-hareket-durum" rol="satirMetni" renk={renk.soluk} tekSatir>
          {skT(DURUM_METNI[durum][0], DURUM_METNI[durum][1])}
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
});
