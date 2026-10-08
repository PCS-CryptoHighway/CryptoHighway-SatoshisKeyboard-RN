/**
 * Blok 110 · Tahta — SK › BOARDS yolu (iOS `SKYol.skBoards` → `SKBoardsKoku`,
 * tur 18 + 19). Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 * Ekran `src/sk/tahta/**`te (şerit tablosu `GET /sk/boards` + kesim kayıtları
 * `GET /sk/cutoff/history`); burası yalnız tabanda dürüst boş kökü olan yolu ona
 * açar. Tabandaki `bos` kaydı (`YOL_TABANI.skBoards`) yerinde kalır: bu dosya geri
 * alınırsa yol kendiliğinden dürüst boş köke döner (A-13). Çekmece satırı → İTİLEN
 * ekran (kendi başlığı + geri); `skBoards` iOS'ta da dünya içinde açılmaz.
 */
import type { SkGrupRotalari } from '../kayit';
import { SkBoardsKoku } from '../../tahta/SkBoardsKoku';

export const TAHTA_ROTALARI = { skBoards: 'SkTahtaBoards' } as const;

export const rotalar: SkGrupRotalari = {
  yollar: {
    skBoards: { rota: TAHTA_ROTALARI.skBoards },
  },
  // `component` GETTER: ekran modülü kayıttan önce yüklenirse statik değer `undefined` yakalar (A-24 ölçümü; RN-2).
  ekranlar: [
    { ad: TAHTA_ROTALARI.skBoards, get component() { return SkBoardsKoku; }, options: { animation: 'slide_from_right' } },
  ],
};
