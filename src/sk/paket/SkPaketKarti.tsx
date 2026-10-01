/**
 * Tek paketin kartı (iOS `SKPaketKarti`; prototip `Packs.tsx` `PackCard`):
 * ad · blurb · ⓘ `packs.currency` · para seçici (2 sütun, KEYS yok) · ücret
 * satırı + ⓘ `packs.buyback` · ODDS · OPEN (tam genişlik, 2 px vurgu
 * çerçeve) · son hata (tek satır).
 *
 * ═══ DOPAMİN SINIRI (§9 D4) ═══
 * Tek eylem OPEN'dır ve onay ister (kök ekranın diyaloğu). "Bir daha aç",
 * art arda açma, indirimli ikinci paket YOK; prototipin "OPEN GIFT PACK"
 * düğmesi sunucuda karşılığı olmadığı için çizilmez.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OLCU_SABIT, temaStili, useTema } from '../tema';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { PaketYazi, paketHissi } from './ortak';
import { SkOranTablosu } from './SkOranTablosu';
import { paketDili, paketT } from './dil';
import {
  hataAnahtari,
  paketParalari,
  paraMetni,
  type Paket,
  type PaketHatasi,
  type PaketParasi,
} from './sozlesme';

const useStil = temaStili(t => ({
  kart: { ...t.rol.kart, gap: 12 },
  ust: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  adlar: { flex: 1, gap: 2 },
  secici: { flexDirection: 'row', gap: 6 },
  secenek: {
    flex: 1,
    height: OLCU_SABIT.hedef,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: OLCU_SABIT.cipKosesi,
    borderWidth: 1,
    borderColor: t.renk.cizgi,
  },
  secenekSecili: { backgroundColor: t.renk.vurgu10, borderColor: t.renk.vurgu },
  ucret: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ac: {
    height: OLCU_SABIT.hedef,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: t.olcu.dugmeKosesi,
    borderWidth: 2,
    borderColor: t.renk.vurgu,
    backgroundColor: t.renk.vurgu10,
  },
}));

type Props = {
  paket: Paket;
  para: PaketParasi;
  paraSec: (p: PaketParasi) => void;
  /** Bu paketin son hatası (409 bakiye…) — kartın altında tek satır. */
  hata?: PaketHatasi;
  ac: () => void;
};

/** "+ chain fee 1 gold · sell-back at opening 102 gold" (iOS `ucretSatiri`). */
export const ucretSatiri = (paket: Paket, para: PaketParasi, dil: string): string => {
  let geri = paketT('sk.paket.geriAlimSatiri', 'sell-back 85% at opening');
  const tutar = paket.buyback?.[para];
  if (tutar !== undefined) {
    geri = `${paketT('sk.paket.geriAlimTutari', 'sell-back at opening')} ${paraMetni(para, tutar, dil)}`;
  }
  const ucret = paket.chainFee?.[para];
  if (ucret === undefined) return geri;
  return `${paketT('sk.paket.zincirUcreti', '+ chain fee')} ${paraMetni(para, ucret, dil)} · ${geri}`;
};

export const acMetni = (paket: Paket, para: PaketParasi, dil: string): string => {
  const ac = paketT('sk.paket.ac', 'OPEN');
  const fiyat = paket.price[para];
  return fiyat === undefined ? ac : `${ac} · ${paraMetni(para, fiyat, dil)}`;
};

export const SkPaketKarti: React.FC<Props> = ({ paket, para, paraSec, hata, ac }) => {
  const s = useStil();
  const { renk } = useTema();
  const dil = paketDili();
  const fiyat = paket.price[para];
  return (
    <View testID={`sk-paket-${paket.id}`} style={s.kart}>
      <View style={s.ust}>
        <View style={s.adlar}>
          <PaketYazi rol="kartBasligi" renk={renk.metin} tekSatir>{paket.name}</PaketYazi>
          <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir>{paket.blurb}</PaketYazi>
        </View>
        <SkBilgiDugmesi kimlik="packs.currency" />
      </View>

      <View style={s.secici}>
        {paketParalari(paket).map(p => {
          const secili = p === para;
          const miktar = paket.price[p];
          return (
            <Pressable
              key={p}
              testID={`sk-paket-para-${paket.id}-${p}`}
              accessibilityRole="button"
              accessibilityState={{ selected: secili }}
              onPress={() => {
                paketHissi('light');
                paraSec(p);
              }}
              style={[s.secenek, secili && s.secenekSecili]}
            >
              <PaketYazi rol="satirMetni" renk={secili ? renk.vurgu : renk.soluk} tekSatir mono>
                {miktar === undefined ? '' : paraMetni(p, miktar, dil)}
              </PaketYazi>
            </Pressable>
          );
        })}
      </View>

      {fiyat !== undefined ? (
        <View style={s.ucret}>
          <PaketYazi testID={`sk-paket-ucret-${paket.id}`} rol="satirMetni" renk={renk.soluk} tekSatir mono style={styles.esnekDegil}>
            {ucretSatiri(paket, para, dil)}
          </PaketYazi>
          <SkBilgiDugmesi kimlik="packs.buyback" />
        </View>
      ) : null}

      <SkOranTablosu oranlar={paket.odds} paketId={paket.id} />

      <Pressable
        testID={`sk-paket-ac-${paket.id}`}
        accessibilityRole="button"
        onPress={() => {
          paketHissi('medium');
          ac();
        }}
        style={s.ac}
      >
        <PaketYazi rol="dugme" renk={renk.vurgu} tekSatir mono>{acMetni(paket, para, dil)}</PaketYazi>
      </Pressable>

      {hata ? (
        <PaketYazi testID={`sk-paket-hata-${paket.id}`} rol="satirMetni" renk={renk.zarar} tekSatir>
          {paketT(...hataAnahtari(hata))}
        </PaketYazi>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({ esnekDegil: { flexShrink: 1 } });
