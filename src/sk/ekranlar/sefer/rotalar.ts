/**
 * A-22 · Sefer + Hunt — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Giriş noktaları (iOS `SKRayKoku` · ANDROID-PARITE §1.3 #67–68):
 *   Pro › SEFER (`sefer`) · Pro › HUNT (`hunt`). İkisi de tabanda `bos`;
 *   `devralir` gerekmez. Ekranlar itilir (dünya içine gömmek A-12'nin işi).
 */
import type { SkGrupRotalari } from '../kayit';
import { SEFER_ROTASI, SeferEkrani } from './SeferEkrani';
import { HUNT_ROTASI, HuntEkrani } from './HuntEkrani';

/** iOS'ta okuma yüzeyi sağdan itilir; kabuğun boş kökü de böyle (`SkBosKokEkrani`). */
const itilen = { animation: 'slide_from_right' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    sefer: { rota: SEFER_ROTASI },
    hunt: { rota: HUNT_ROTASI },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: SEFER_ROTASI, get component() { return SeferEkrani; }, options: itilen },
    { ad: HUNT_ROTASI, get component() { return HuntEkrani; }, options: itilen },
  ],
};
