/**
 * ODDS — paketin her sonucu ve ihtimali, açmadan ÖNCE ve HER ZAMAN görünür
 * (iOS `SKOranTablosu`; M2 §9 D4). Çerçeveli kutu · p-8 · başlık etiket ·
 * satır: 8 px nokta · ad · yüzde. Satır adı `sk.paket.oran.<paket>.<oran>` (KARAR 82 b, iOS Blok 117).
 *
 * ⚠ Yüzde yalnız `weightBps`ten türer; bu dosyada oran sayısı YOKTUR
 *   (`__tests__/oranNobeti.test.ts`). Toplam 10 000 bps değilse tablo bunu
 *   SÖYLER — eksik ya da fazla bir tablo "tamam" görünmez.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { temaStili, useTema } from '../tema';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { PaketYazi, nadirlikRengi } from './ortak';
import { oranEtiketi, paketDili, paketT } from './dil';
import { TAM_TABLO_BPS, nadirlikOku, oranToplami, yuzde, type PaketOrani } from './sozlesme';

const useStil = temaStili(t => ({
  kutu: {
    gap: 4,
    padding: 8,
    borderWidth: 1,
    borderColor: t.renk.cizgi,
    borderRadius: t.olcu.dugmeKosesi,
  },
  baslik: { flexDirection: 'row', alignItems: 'center', minHeight: t.olcu.bilgiCapi },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
}));

type Props = { oranlar: PaketOrani[]; paketId: string };

export const SkOranTablosu: React.FC<Props> = ({ oranlar, paketId }) => {
  const s = useStil();
  const { renk } = useTema();
  const dil = paketDili();
  return (
    <View testID={`sk-paket-oranlar-${paketId}`} style={s.kutu}>
      <View style={s.baslik}>
        <PaketYazi rol="etiket" renk={renk.soluk} tekSatir style={styles.esnek}>
          {paketT('sk.paket.oranlar', 'ODDS')}
        </PaketYazi>
        <SkBilgiDugmesi kimlik="packs.odds" />
      </View>
      {oranlar.map(o => (
        <View
          key={o.id}
          testID={`sk-paket-oran-${paketId}-${o.id}`}
          style={s.satir}
          accessible
          accessibilityLabel={`${oranEtiketi(paketId, o)} ${yuzde(o.weightBps, dil)}`}
        >
          <View style={[styles.nokta, { backgroundColor: nadirlikRengi(renk, nadirlikOku(o.rarity)) }]} />
          <PaketYazi rol="satirMetni" renk={renk.metin} tekSatir style={styles.esnek}>
            {oranEtiketi(paketId, o)}
          </PaketYazi>
          <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir mono>
            {yuzde(o.weightBps, dil)}
          </PaketYazi>
        </View>
      ))}
      {oranToplami(oranlar) !== TAM_TABLO_BPS ? (
        <PaketYazi testID={`sk-paket-oran-eksik-${paketId}`} rol="satirMetni" renk={renk.zarar} tekSatir>
          {paketT('sk.paket.oranEksik', 'Odds from the server do not add up to 100%.')}
        </PaketYazi>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1 },
  nokta: { width: 8, height: 8, borderRadius: 4 },
});
