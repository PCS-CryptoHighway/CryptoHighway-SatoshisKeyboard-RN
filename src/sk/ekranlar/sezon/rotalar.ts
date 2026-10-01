/**
 * A-19 · Sezon + etkinlik + VIP — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 */
import type { SkGrupRotalari } from '../kayit';

export const rotalar: SkGrupRotalari = {
  yollar: {},
  ekranlar: [],
};
