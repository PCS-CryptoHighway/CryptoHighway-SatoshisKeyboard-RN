/**
 * A-14 · Sosyal — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 * `yol.ts` bu `yollar`ı tabana bindirir (tabanda `bos` olan `worldChat` ve
 * `dmInbox` gerçek ekrana açılır); `SkNavigator` `ekranlar`ı her dünya
 * yığınına kaydeder. Bu dosya dışında ortak dosyaya dokunulmaz.
 *
 * `directMessage` bir `SKYol` değil (iOS'ta argümanlı Classic rota): yalnız
 * ekran olarak kaydedilir, gelen kutusundan `{ peerId, peerUsername }` ile itilir.
 */
import type { SkGrupRotalari } from '../kayit';
import { DunyaSohbetiEkrani } from './DunyaSohbetiEkrani';
import { DmGelenKutusuEkrani } from './DmGelenKutusuEkrani';
import { DirektMesajEkrani } from './DirektMesajEkrani';
import { SOSYAL_ROTA } from './rotaAdlari';

export const rotalar: SkGrupRotalari = {
  yollar: {
    worldChat: { rota: SOSYAL_ROTA.dunyaSohbeti },
    dmInbox: { rota: SOSYAL_ROTA.gelenKutusu },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: SOSYAL_ROTA.dunyaSohbeti, get component() { return DunyaSohbetiEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: SOSYAL_ROTA.gelenKutusu, get component() { return DmGelenKutusuEkrani; }, options: { animation: 'slide_from_right' } },
    { ad: SOSYAL_ROTA.direktMesaj, get component() { return DirektMesajEkrani; }, options: { animation: 'slide_from_right' } },
  ],
};
