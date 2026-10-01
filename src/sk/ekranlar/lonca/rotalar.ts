/**
 * A-20 · Lonca + Clash — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 * `orders` (Pro › ORDERS) ve `clash` (Pro › CLASH) tabanda dürüst boş köktü;
 * burada yazılınca `yolTablosu()` onları gerçek ekrana açar. `SkClashMaci`
 * argümanlı Classic rota (`pushClashMatch(id:)`): `SKYol`da yok, ebeveyni
 * Clash lobisiyle gelir (ANDROID-PARITE §1.5). Başka ortak dosyaya dokunulmaz.
 *
 * ⚠ `component` GETTER: ekran modülleri `kabuk/yol`u (→ `kayit` → bu dosya)
 *   import eder. Ekran kayıttan ÖNCE yüklenirse döngü kapanır ve statik
 *   `component: Ekran` `undefined` yakalar (A-24 ölçümü). Getter, kayıt okuduğu
 *   an çözülür.
 */
import type { SkGrupRotalari } from '../kayit';
import { ClashLobiEkrani } from './clash/ClashLobiEkrani';
import { ClashMacEkrani } from './clash/ClashMacEkrani';
import { OrderHubEkrani } from './orders/OrderHubEkrani';
import { LONCA_ROTA } from './rotaAdlari';

const ITILEN = { animation: 'slide_from_right' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    orders: { rota: LONCA_ROTA.orderHub },
    clash: { rota: LONCA_ROTA.clashLobi },
  },
  ekranlar: [
    {
      ad: LONCA_ROTA.orderHub,
      get component() {
        return OrderHubEkrani;
      },
      options: ITILEN,
    },
    {
      ad: LONCA_ROTA.clashLobi,
      get component() {
        return ClashLobiEkrani;
      },
      options: ITILEN,
    },
    {
      ad: LONCA_ROTA.clashMaci,
      get component() {
        return ClashMacEkrani;
      },
      options: ITILEN,
    },
  ],
};
