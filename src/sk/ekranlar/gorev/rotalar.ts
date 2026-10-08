/**
 * A-26 · Görev — DAILY QUESTS yolu (kuyruk a8; iOS 9c31896f `SKYol.dailyQuests` +
 * `SKCipKapisi.gunlukGorevler`). Sözleşme: `../kayit.ts` + RN `DURUM.md` › A-13.
 *
 * iOS'ta çekmecenin DAILY QUESTS satırı Activity'ye gider ve "quests" çıpasına
 * kayar (`SKKabukDurumu.ortak.activityCipasi`); KARAR 61 ile sunucu görevleri
 * kapalıyken (`home.available != true`, okunmamış da kapalı) satır dürüst KAPALI
 * çizilir, boş Activity'ye inmez. RN çekmecesinde kapı rozeti yok; aynı rol en
 * küçük doğru biçimde VARIŞTA: kapı açıksa Activity + çıpa, değilse itilen boş
 * kök `kapali` hâliyle ("NOT OPEN ON THIS SERVER").
 *
 * Tabandaki `bos` kaydı (`YOL_TABANI.dailyQuests`) yerinde kalır: bu dosya geri
 * alınırsa yol kendiliğinden dürüst boş köke döner (A-13). Yeni ekran yok —
 * hedefler kabuğun kendi rotaları (`Activity` · `SkBosKok`), `kayitDenetimi` sayar.
 *
 * ⚠ CANLI BAĞ: `rota`/`params` GETTER — kapı gezinme ANINDA okunur (iOS
 *   `SKKapiDurumu` gibi), modül açılışında dondurulmaz.
 */
import type { SkGrupRotalari } from '../kayit';
import { BOS_KOK_ROTASI } from '../kayit';
import { QUEST_CIPASI, gorevlerAcik, useQuestDurumu } from '../../../store/questStore';

const acik = (): boolean => gorevlerAcik(useQuestDurumu.getState().home);

export const rotalar: SkGrupRotalari = {
  yollar: {
    dailyQuests: {
      get rota() {
        return acik() ? 'Activity' : BOS_KOK_ROTASI;
      },
      get params() {
        return acik() ? { cipa: QUEST_CIPASI } : { yol: 'dailyQuests', durum: 'kapali' };
      },
    },
  },
  ekranlar: [],
};
