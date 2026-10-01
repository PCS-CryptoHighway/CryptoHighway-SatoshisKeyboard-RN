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
import { ABONELIK_DURUMU_ROTASI, MAGAZA_ROTASI } from './adlar';
import { MagazaEkrani } from './MagazaEkrani';
import { AbonelikDurumuEkrani } from './AbonelikDurumuEkrani';

export const rotalar: SkGrupRotalari = {
  yollar: {
    purchaseSubscriptions: { rota: MAGAZA_ROTASI, params: { sekme: 'subscriptions' } },
    purchaseGold: { rota: MAGAZA_ROTASI, params: { sekme: 'gold' } },
    packs: { rota: MAGAZA_ROTASI, params: { sekme: 'packs' } },
    subscriptionStatus: { rota: ABONELIK_DURUMU_ROTASI },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse (ekran → kabuk/yol →
  // kayit → bu dosya → ekran) değer o an `undefined`dır; getter kayıt okuduğu an çözer
  // (A-24 ölçümü; `kayit-uctan-uca.test` yükleme sırası testi). Adlar `./adlar`dan
  // (importsuz) — aynı döngü ekran dosyasındaki sabiti de `undefined` yakalıyordu.
  ekranlar: [
    {
      ad: MAGAZA_ROTASI,
      get component() {
        return MagazaEkrani;
      },
    },
    {
      ad: ABONELIK_DURUMU_ROTASI,
      get component() {
        return AbonelikDurumuEkrani;
      },
    },
  ],
};
