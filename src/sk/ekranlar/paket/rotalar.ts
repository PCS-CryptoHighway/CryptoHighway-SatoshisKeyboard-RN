/**
 * A-24 · SK Packs — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 * `skPacks` (Keyboard › Workshop › PACKS) tabanda dürüst boş kökken burada
 * gerçek ekrana açılır: `SkPaketlerEkrani` (`src/sk/paket/**`; iOS
 * `SKPaketlerKoku`). Bu dosya geri alınırsa yol kendiliğinden boş köke döner.
 *
 * iOS PACKS'i dünya İÇİNDE açar; RN'de gerçek ekranlı çip bugün İTER (A-13
 * açık notu, gömme A-12). Gömülebilir kök hazır: `SkPaketlerKoku`
 * (`{ dunya, altPay }`, `SkBosKok` ile aynı imza).
 */
import type { SkGrupRotalari } from '../kayit';
import { SkPaketlerEkrani } from '../../paket/SkPaketlerKoku';

export const SK_PAKET_ROTASI = 'SkPaketPacks';

export const rotalar: SkGrupRotalari = {
  yollar: { skPacks: { rota: SK_PAKET_ROTASI } },
  ekranlar: [
    {
      ad: SK_PAKET_ROTASI,
      // Getter: bileşen OKUNDUĞU an çözülür (`grupEkranlari()`). `src/sk/paket`
      // bu dosyadan önce yüklenirse (paket → kabuk/yol → kayit → burası)
      // statik değer `undefined` yakalardı; getter yükleme sırasından bağımsız.
      get component() {
        return SkPaketlerEkrani;
      },
      options: { animation: 'slide_from_right' },
    },
  ],
};
