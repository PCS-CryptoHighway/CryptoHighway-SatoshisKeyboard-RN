/**
 * Tek paketin kartı (iOS `SKPaketKarti` @ d57474b2; prototip `Packs.tsx` `PackCard`):
 * ad · açıklama (`sk.paket.blurb.<id>`, yedek DTO blurb) · ⓘ `packs.currency` · para seçici (sunucu kataloğunun verdiği
 * kadar sütun) · ücret satırı + ⓘ `packs.buyback` · ODDS · OPEN (tam genişlik,
 * 2 px vurgu çerçeve) · yetmiyor satırı · hediye paketi düğmesi (`veri`
 * çerçeve, ⓘ `packs.gift`) · son hata (tek satır).
 *
 * ═══ KEYS SÜTUNU (DERSLER KARAR 55) ═══
 * Prototipin 3 sütunu; üçüncüsü (KEYS) yalnız katalog `keys` fiyatı verdiğinde
 * çizilir (sunucu yüklemi `keysKazanilir()`; yanlışken 2 sütun). §9 D8'in
 * "M2'de çizilmez" hükmü bu yükleme bağlandı.
 *
 * ═══ BASILMADAN KAPALI (KARAR 55 e · KARAR 53 d) ═══
 * Bakiye BİLİNİYOR ve bedele (fiyat + zincir ücreti) yetmiyorsa OPEN basılmadan
 * kapalıdır; altında tek satır: bedel · bakiye · (KEYS'te) kaynak satırı
 * (`keysEarnable`'a göre iki hâl, KEYS harcayan her yüzeyde aynı). Bakiye
 * bilinmiyorsa düğme açık kalır — sunucu son sözü söyler (409).
 *
 * ═══ DOPAMİN SINIRI (§9 D4) ═══
 * Tek eylem OPEN'dır ve onay ister (kök ekranın diyaloğu). "Bir daha aç",
 * art arda açma, indirimli ikinci paket YOK. Hediye paketi (S2-k, cüzdan
 * başına bir kez, ücretsiz) yalnız sunucu `gift.available` dediğinde çizilir
 * ve aynı onaydan geçer; açıldıktan sonra düğme kalkar.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OLCU_SABIT, temaStili, useTema } from '../tema';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { PaketYazi, paketHissi } from './ortak';
import { SkOranTablosu } from './SkOranTablosu';
import { hataMetni, keysKaynakMetni, paketAciklamasi, paketAdi, paketDili, paketT } from './dil';
import {
  hediyeAcilabilir,
  paketBedeli,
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
  kapali: { opacity: 0.4 },
  hediyeSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hediye: {
    flex: 1,
    height: OLCU_SABIT.hedef,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: t.olcu.dugmeKosesi,
    borderWidth: 2,
    borderColor: t.renk.veri,
  },
}));

type Props = {
  paket: Paket;
  para: PaketParasi;
  paraSec: (p: PaketParasi) => void;
  /** Seçili paradaki bilinen bakiye (sunucu birimi); `undefined` = bilinmiyor. */
  bakiye?: number;
  /** KEYS kaynak satırının hâli (`/sk/wallet keysEarnable`). */
  keysKazanilir: boolean;
  /** Bu paketin son hatası (409 bakiye…) — kartın altında tek satır. */
  hata?: PaketHatasi;
  ac: () => void;
  hediyeAc: () => void;
};

/** Bakiye biliniyor ve bedele yetmiyor mu — OPEN basılmadan kapalı (iOS `yetmiyor`). */
export const yetmiyor = (paket: Paket, para: PaketParasi, bakiye: number | undefined): boolean => {
  const gereken = paketBedeli(paket, para);
  return bakiye !== undefined && gereken !== undefined && bakiye < gereken;
};

/** Tek satır: bedel · bakiye · (KEYS'te) kaynak — KARAR 55 (e) (iOS `yetmiyorSatiri`). */
export const yetmiyorSatiri = (
  paket: Paket,
  para: PaketParasi,
  bakiye: number | undefined,
  keysKazanilir: boolean,
  dil: string,
): string => {
  const parca: string[] = [];
  const f = paket.price[para];
  if (f !== undefined) {
    let fiyat = `${paketT('sk.paket.onay.fiyat', 'Price')}: ${paraMetni(para, f, dil)}`;
    const u = paket.chainFee?.[para];
    if (u !== undefined && u > 0) fiyat += ` + ${paraMetni(para, u, dil)} ${paketT('sk.paket.onay.ucret', 'chain fee')}`;
    parca.push(fiyat);
  }
  if (bakiye !== undefined) parca.push(`${paketT('sk.paket.bakiye', 'Balance')}: ${paraMetni(para, bakiye, dil)}`);
  if (para === 'keys') parca.push(keysKaynakMetni(keysKazanilir));
  return parca.join(' · ');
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

export const SkPaketKarti: React.FC<Props> = ({ paket, para, paraSec, bakiye, keysKazanilir, hata, ac, hediyeAc }) => {
  const s = useStil();
  const { renk } = useTema();
  const dil = paketDili();
  const fiyat = paket.price[para];
  const kapali = yetmiyor(paket, para, bakiye);
  return (
    <View testID={`sk-paket-${paket.id}`} style={s.kart}>
      <View style={s.ust}>
        <View style={s.adlar}>
          <PaketYazi rol="kartBasligi" renk={renk.metin} tekSatir>{paketAdi(paket)}</PaketYazi>
          <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir>{paketAciklamasi(paket)}</PaketYazi>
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
        accessibilityState={{ disabled: kapali }}
        disabled={kapali}
        onPress={() => {
          paketHissi('medium');
          ac();
        }}
        style={[s.ac, kapali && s.kapali]}
      >
        <PaketYazi rol="dugme" renk={renk.vurgu} tekSatir mono>{acMetni(paket, para, dil)}</PaketYazi>
      </Pressable>

      {kapali ? (
        <PaketYazi testID={`sk-paket-yetmiyor-${paket.id}`} rol="satirMetni" renk={renk.soluk} mono>
          {yetmiyorSatiri(paket, para, bakiye, keysKazanilir, dil)}
        </PaketYazi>
      ) : null}

      {hediyeAcilabilir(paket) ? (
        // Prototip `OPEN GIFT PACK` (`Packs.tsx:86-97`): `border-data` · ⓘ `packs.gift`.
        <View style={s.hediyeSatiri}>
          <Pressable
            testID={`sk-paket-hediye-${paket.id}`}
            accessibilityRole="button"
            onPress={() => {
              paketHissi('medium');
              hediyeAc();
            }}
            style={s.hediye}
          >
            <PaketYazi rol="dugme" renk={renk.veri} tekSatir>{paketT('paket.hediye.ac', 'OPEN GIFT PACK')}</PaketYazi>
          </Pressable>
          <SkBilgiDugmesi kimlik="packs.gift" />
        </View>
      ) : null}

      {hata ? (
        <PaketYazi testID={`sk-paket-hata-${paket.id}`} rol="satirMetni" renk={renk.zarar} tekSatir>
          {hataMetni(hata)}
        </PaketYazi>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({ esnekDegil: { flexShrink: 1 } });
