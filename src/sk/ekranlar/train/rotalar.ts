/**
 * Blok 519 · TRAIN — rota kaydı. Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 * `trainDersler` (Train › Lessons rayının LESSONS çipi + kökün TODAY'S LESSON
 * tuşu) tabanda dürüst boş köktü (`yol.ts` › `YOL_TABANI`); bu satırla gerçek
 * listeye açılır. Taban kaydı yerinde kalır: bu dosya geri alınırsa yol
 * kendiliğinden boş köke döner (A-13). Oynatıcı yolsuz iç ekrandır (kartın
 * START'ı iter, iOS `Screen.skTrainDers(id:)`).
 *
 * Bayrak kapısı (`SK_TRAIN_ENABLED`, `kapi.ts`) çip/çekmece tarafında kalır;
 * ekran kapalı sunucuda kodsuz 404'ü okur ve "NOT OPEN ON THIS SERVER" yazar.
 * PATHS · MASTERCLASS · PROGRESS bu blokta yok → tabanın boş kökü (dürüst).
 */
import type { SkGrupRotalari } from '../kayit';
import { DERS_LISTESI_ROTASI, DERS_OYNATICI_ROTASI, DersListesi } from './DersListesi';
import { DersOynatici } from './DersOynatici';

const itilen = { animation: 'slide_from_right' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    trainDersler: { rota: DERS_LISTESI_ROTASI },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24).
  ekranlar: [
    { ad: DERS_LISTESI_ROTASI, get component() { return DersListesi; }, options: itilen },
    { ad: DERS_OYNATICI_ROTASI, get component() { return DersOynatici; }, options: itilen },
  ],
};
