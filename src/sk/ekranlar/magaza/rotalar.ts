/**
 * A-16 · Mağaza — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Dört yol (hepsi tabanda `bos`) açılır:
 *   purchaseSubscriptions · purchaseGold · packs → `SkMagazaVitrin` (sekme parametresi)
 *   subscriptionStatus                         → `SkMagazaUyelik`
 */
import type { SkGrupRotalari } from '../kayit';
import { MagazaEkrani, MAGAZA_ROTASI } from './MagazaEkrani';
import { AbonelikDurumuEkrani, ABONELIK_DURUMU_ROTASI } from './AbonelikDurumuEkrani';

export const rotalar: SkGrupRotalari = {
  yollar: {
    purchaseSubscriptions: { rota: MAGAZA_ROTASI, params: { sekme: 'subscriptions' } },
    purchaseGold: { rota: MAGAZA_ROTASI, params: { sekme: 'gold' } },
    packs: { rota: MAGAZA_ROTASI, params: { sekme: 'packs' } },
    subscriptionStatus: { rota: ABONELIK_DURUMU_ROTASI },
  },
  ekranlar: [
    { ad: MAGAZA_ROTASI, component: MagazaEkrani },
    { ad: ABONELIK_DURUMU_ROTASI, component: AbonelikDurumuEkrani },
  ],
};
