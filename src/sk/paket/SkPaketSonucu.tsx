/**
 * Açılışın sonuç kartı (iOS `SKPaketSonucu`; prototip `Crate` reveal kartı:
 * w 320 · p-20 · 2 px nadirlik çerçevesi · nadirlik rozeti · glif 96 · ad).
 *
 * ═══ TEK CTA ÇİFTİ (M2 §9 D4) ═══
 * KEEP · SELL BACK 85%. Başka düğme YOK. Geri alım yalnız bu açılışta ve
 * sunucunun verdiği `buybackUntil` içinde; süre dolduysa düğme çizilmez
 * (geri sayım da yok — baskı dili yok). Sunucu yine de son sözü söyler
 * (409 BUYBACK_CLOSED → tek satır).
 *
 * ═══ MAKBUZ ═══
 * Harcamanın kapanışı sessiz değil: kart ne ödendiğini, geri alımda ne iade
 * edildiğini söyler.
 */
import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { OLCU_SABIT, temaStili, useTema } from '../tema';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { PaketIkon, PaketYazi, nadirlikRengi, paketHissi, usePaketDeposu } from './ortak';
import { paketDili, paketT } from './dil';
import {
  geriAlimAcik,
  hataAnahtari,
  nadirlikAnahtari,
  nadirlikOku,
  paraMetni,
  paraOku,
  type PaketAcilisi,
  type PaketHatasi,
  type PaketNadirligi,
  type PaketParasi,
} from './sozlesme';

const useStil = temaStili(t => ({
  kart: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    gap: 12,
    padding: 20,
    borderRadius: t.olcu.kartKosesi,
    borderWidth: 2,
    backgroundColor: t.renk.zemin,
  },
  glif: { height: 96, alignItems: 'center', justifyContent: 'center' },
  seri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dugmeler: { alignSelf: 'stretch', gap: 8, paddingTop: 4 },
  geriSatir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dugme: {
    flex: 1,
    height: OLCU_SABIT.hedef,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: t.olcu.dugmeKosesi,
  },
  birincil: { backgroundColor: t.renk.vurgu },
  ikincil: { borderWidth: 1, borderColor: t.renk.cizgi },
}));

export const nadirlikEtiketi = (n: PaketNadirligi) => paketT(nadirlikAnahtari(n), n);

/** S2-c `reward.kind`: keycaps | animation | badge | frame | pfp (iOS `glif`). */
export const odulGlifi = (a: PaketAcilisi): string => {
  if (a.reward.type !== 'cosmetic') return 'scroll';
  switch (a.reward.kind) {
    case 'keycaps':
      return 'keyboard';
    case 'animation':
      return 'sparkles';
    case 'badge':
      return 'rosette';
    case 'frame':
      return 'square.dashed';
    case 'pfp':
      return 'person.crop.circle';
    default:
      return 'seal';
  }
};

export const odulAdi = (a: PaketAcilisi): string => {
  const o = a.reward;
  const n = nadirlikOku(a.rarity) ?? 'common';
  if (o.type === 'cosmetic') return o.name ?? nadirlikEtiketi(n);
  const parca: string[] = [];
  if (o.copy && o.copy > 0) {
    parca.push(`${o.copy} ${o.copy === 1 ? paketT('sk.paket.copyScroll', 'Copy Scroll') : paketT('sk.paket.copyScrolls', 'Copy Scrolls')}`);
  }
  if (o.boost && o.boost > 0) {
    parca.push(`${o.boost} ${o.boost === 1 ? paketT('sk.paket.boostScroll', 'Boost Scroll') : paketT('sk.paket.boostScrolls', 'Boost Scrolls')}`);
  }
  return parca.join(' + ');
};

const seriMetni = (a: PaketAcilisi, seri: number, dil: string): string => {
  const no = `No. ${seri.toLocaleString(dil === 'tr' ? 'tr-TR' : 'en-US')}`;
  return a.reward.season === undefined ? no : `${paketT('sk.paket.sezon', 'Season')} ${a.reward.season} · ${no}`;
};

type Props = {
  acilis: PaketAcilisi;
  /** Ödenen tutarın metni (sunucu `price` ya da açılan paketin fiyatı). */
  odenen?: string;
  kapat: () => void;
  /** Saat (test enjekte eder); geri alım süresi SUNUCUNUN anıyla kıyaslanır. */
  simdi?: () => number;
};

export const SkPaketSonucu: React.FC<Props> = ({ acilis, odenen, kapat, simdi = Date.now }) => {
  const s = useStil();
  const { renk } = useTema();
  const depo = usePaketDeposu();
  const dil = paketDili();
  const [iade, setIade] = useState<string>();
  const [hata, setHata] = useState<PaketHatasi>();
  const satiliyor = useRef(false);
  const n = nadirlikOku(acilis.rarity) ?? 'common';
  const vurgu = nadirlikRengi(renk, n);
  const para = paraOku(acilis.currency);

  const geriSat = async (p: PaketParasi) => {
    // Çift dokunuş iki istek doğurmaz; düğme görünür kalır (sessiz kapı yok).
    if (satiliyor.current) return;
    satiliyor.current = true;
    try {
      const sonuc = await depo.getState().geriSat(acilis);
      if (sonuc.tamam) {
        paketHissi('light');
        setIade(paraMetni(paraOku(sonuc.deger.currency) ?? p, sonuc.deger.refund, dil));
      } else {
        setHata(sonuc.hata);
      }
    } finally {
      satiliyor.current = false;
    }
  };

  const geriSatilabilir =
    iade === undefined && hata?.tur !== 'geriAlimKapali' && geriAlimAcik(acilis, simdi()) && para !== undefined;

  return (
    <View testID="sk-paket-sonuc" style={[s.kart, { borderColor: vurgu }]}>
      <PaketYazi testID="sk-paket-sonuc-nadirlik" rol="rozet" renk={vurgu} tekSatir>{nadirlikEtiketi(n)}</PaketYazi>
      <View style={s.glif}>
        <PaketIkon ad={odulGlifi(acilis)} boy={40} renk={vurgu} />
      </View>
      <PaketYazi testID="sk-paket-sonuc-ad" rol="kartBasligi" renk={renk.metin} tekSatir>{odulAdi(acilis)}</PaketYazi>

      {acilis.reward.serial !== undefined ? (
        <View style={s.seri}>
          <PaketYazi rol="satirMetni" renk={renk.soluk} tekSatir mono>{seriMetni(acilis, acilis.reward.serial, dil)}</PaketYazi>
          {/* iOS `inventory.serial` — RN ⓘ kataloğunda sayfası yoksa SkBilgiDugmesi çizmez. */}
          <SkBilgiDugmesi kimlik="inventory.serial" />
        </View>
      ) : null}

      {odenen ? (
        <PaketYazi testID="sk-paket-makbuz" rol="satirMetni" renk={renk.soluk} tekSatir mono>
          {`${paketT('sk.paket.makbuz', 'Paid')} ${odenen}`}
        </PaketYazi>
      ) : null}
      {iade ? (
        <PaketYazi testID="sk-paket-iade" rol="satirMetni" renk={renk.kazanc} tekSatir mono>
          {`${paketT('sk.paket.iadeMakbuzu', 'Sold back for')} ${iade}`}
        </PaketYazi>
      ) : null}
      {hata ? (
        <PaketYazi testID="sk-paket-sonuc-hata" rol="satirMetni" renk={renk.zarar} tekSatir>
          {paketT(...hataAnahtari(hata))}
        </PaketYazi>
      ) : null}

      <View style={s.dugmeler}>
        <Pressable
          testID="sk-paket-tut"
          accessibilityRole="button"
          onPress={() => {
            paketHissi('light');
            kapat();
          }}
          style={[s.dugme, s.birincil]}
        >
          <PaketYazi rol="dugme" renk={renk.vurguUstu} tekSatir mono>
            {iade === undefined ? paketT('sk.paket.tut', 'KEEP') : paketT('sk.paket.kapat', 'CLOSE')}
          </PaketYazi>
        </Pressable>
        {geriSatilabilir && acilis.buybackAmount !== undefined && para ? (
          <View style={s.geriSatir}>
            <Pressable
              testID="sk-paket-geri-sat"
              accessibilityRole="button"
              onPress={() => {
                paketHissi('light');
                geriSat(para);
              }}
              style={[s.dugme, s.ikincil]}
            >
              <PaketYazi rol="dugme" renk={renk.metin} tekSatir mono>
                {`${paketT('sk.paket.geriSat', 'SELL BACK 85%')} · ${paraMetni(para, acilis.buybackAmount, dil)}`}
              </PaketYazi>
            </Pressable>
            <SkBilgiDugmesi kimlik="packs.buyback" />
          </View>
        ) : null}
      </View>
    </View>
  );
};
