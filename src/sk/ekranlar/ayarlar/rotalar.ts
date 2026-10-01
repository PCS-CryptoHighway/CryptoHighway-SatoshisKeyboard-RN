/**
 * A-15 · Ayarlar + istatistik — rota KAYDI (A-13 kancası, ANDROID-PARITE §2).
 *
 * Biçim A-13'ün: `{ yollar, ekranlar }`. `yol.ts` grupların `yollar`ını
 * tabloya bindirir (`bos` → `rota`), `SkNavigator` grupların `ekranlar`ını
 * her dünya yığınına kaydeder. Bu dosya ortak hiçbir dosyaya dokunmaz; A-13
 * birleşince dört yol kendiliğinden gerçek ekrana çıkar. O güne kadar dört
 * yol `yol.ts`te dürüst boş kökte kalır (sayım 27/51 değişmez).
 *
 * Rota adları `Sk` önekli: Classic yığınının adlarıyla (`Profile` ›
 * `Notifications`, `Settings`…) çakışmaz; Classic ekranlarına dokunulmaz.
 */
import type React from 'react';
import type { SkYol } from '../../kabuk/sozlesme';
import type { SkRnHedefi } from '../../kabuk/yol';
import { BildirimAyarlari } from './BildirimAyarlari';
import { GrafikAyarlari } from './GrafikAyarlari';
import { SifreGuncelle } from './SifreGuncelle';
import { Istatistik } from './Istatistik';

export type SkEkranKaydi = { ad: string; component: React.ComponentType<any> };
export type SkRotaGrubu = {
  yollar: Partial<Record<SkYol, Exclude<SkRnHedefi, null>>>;
  ekranlar: SkEkranKaydi[];
};

export const AYARLAR_ROTALARI: SkRotaGrubu = {
  yollar: {
    notificationsSettings: { rota: 'SkBildirimAyarlari' },
    graphicsSettings: { rota: 'SkGrafikAyarlari' },
    updatePassword: { rota: 'SkSifreGuncelle' },
    userStats: { rota: 'SkIstatistik' },
  },
  ekranlar: [
    { ad: 'SkBildirimAyarlari', component: BildirimAyarlari },
    { ad: 'SkGrafikAyarlari', component: GrafikAyarlari },
    { ad: 'SkSifreGuncelle', component: SifreGuncelle },
    { ad: 'SkIstatistik', component: Istatistik },
  ],
};

export default AYARLAR_ROTALARI;
