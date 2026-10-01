/**
 * A-15 · Ayarlar + istatistik — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * A-13'te boş doğdu; dilim ekranını yazınca bu dosyayı doldurur (başka ortak
 * dosyaya dokunmaz). Tabanda `bos` olan yol buraya yazılınca gerçek ekrana açılır.
 *
 * Dört yol (ANDROID-PARITE §1.3 #40–43) tabanda dürüst boş kökken buraya
 * yazıldı → `devralir` gerekmez. Ekran adları `Sk<Grup><Ekran>`; Classic
 * yığınının adlarıyla (`Profile` › `Notifications`, `Settings`…) çakışmaz.
 */
import type { SkGrupRotalari } from '../kayit';
import { BildirimAyarlari } from './BildirimAyarlari';
import { GrafikAyarlari } from './GrafikAyarlari';
import { SifreGuncelle } from './SifreGuncelle';
import { Istatistik } from './Istatistik';

const itilen = { animation: 'slide_from_right' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    notificationsSettings: { rota: 'SkAyarlarBildirim' },
    graphicsSettings: { rota: 'SkAyarlarGrafik' },
    updatePassword: { rota: 'SkAyarlarSifre' },
    userStats: { rota: 'SkAyarlarIstatistik' },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: 'SkAyarlarBildirim', get component() { return BildirimAyarlari; }, options: itilen },
    { ad: 'SkAyarlarGrafik', get component() { return GrafikAyarlari; }, options: itilen },
    { ad: 'SkAyarlarSifre', get component() { return SifreGuncelle; }, options: itilen },
    { ad: 'SkAyarlarIstatistik', get component() { return Istatistik; }, options: itilen },
  ],
};
