/**
 * Akışa yaprak aboneliği + ürün bağımlılıkları (A-8).
 *
 * `useAkis(akis, s => s.vurus)` — yaprak YALNIZ seçtiği alan değişince yeniden
 * çizilir (iOS `@Observable` yaprak disiplini). Kök hiçbir alanı okumaz.
 */
import { useSyncExternalStore } from 'react';
import { fiyatDeposu } from '../../providers/Price/fiyatDeposu';
import { fx } from '../fx/fx';
import { havuz } from '../fx/parcacik';
import { sistemSaati } from './cekirdek/zamanlayici';
import { beslemeDurumu, type BeslemeDurumu } from './cekirdek/kurallar';
import { UyanisAkisi, urunUykusu, type AkisBagimliliklari, type AkisDurumu } from './akis';
import * as api from './servis/istemci';
import { servisler, useUyanisServis } from './servis/servisler';
import { hesapKaydi, uyanisKaydi } from './servis/kayit';
import { ut } from './metin';
import type { UyanisVaris } from './cekirdek/kapi';
import type { SkVurus } from './cekirdek/vuruslar';

export function useAkis<T>(akis: UyanisAkisi, sec: (d: AkisDurumu) => T): T {
  return useSyncExternalStore(akis.abone, () => sec(akis.durum), () => sec(akis.durum));
}

/** Canlı beslemenin ŞU ANKİ hâli (iOS `SKBeslemeDurumu.simdiki`). */
export const simdikiBesleme = (): BeslemeDurumu => beslemeDurumu(fiyatDeposu.oku('BTC').durum, api.adresVar());

export const urunBagimliliklari = (): AkisBagimliliklari => ({
  saat: sistemSaati,
  uyku: urunUykusu,
  servis: {
    yukle: () => {
      fx.sesHazirla();
      servisler.yukle();
    },
    strikeAcik: () => useUyanisServis.getState().strikeAcik,
    strikeAc: api.strikeAc,
    strikeDurumu: api.strikeDurumu,
    strikeKapat: api.strikeKapat,
    cuzdanBagliMi: servisler.cuzdanBagliMi,
    cuzdanErtele: servisler.cuzdanErtele,
    cuzdanBagla: servisler.cuzdanBagla,
    arcadeAcik: () => useUyanisServis.getState().arcadeAcik,
    arcadeTur: api.arcadeTur,
    arcadeGir: api.arcadeGir,
    arcadeDurum: api.arcadeDurum,
    goldYukle: servisler.goldYukle,
  },
  besleme: simdikiBesleme,
  metin: ut,
  ses: (t, s) => fx.ses(t, s),
  yay: (t, n, sayi, guc) => fx.yay(t, n, sayi, guc),
  vurusYaz: hesapKaydi.vurusYaz,
  tamamla: uyanisKaydi.tamamla,
  gunluk: __DEV__ ? s => console.log(`[skUyanis] ${s}`) : undefined,
});

/** Kökü kurar: kabuk sorusu (h.46a) okunur, akış o cevapla doğar. */
export const akisKur = async (
  baslangic: SkVurus,
  bitis: (v: UyanisVaris) => void,
  bagimliliklar: AkisBagimliliklari = urunBagimliliklari(),
): Promise<UyanisAkisi> => {
  const yanitliydi = await uyanisKaydi.basla();
  havuz.bosalt();
  return new UyanisAkisi(bagimliliklar, yanitliydi, bitis, baslangic);
};
