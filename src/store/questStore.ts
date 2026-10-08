/**
 * DAILY QUESTS durumu — iOS 9c31896f `QuestHomeViewModel.shared` aynası (kuyruk a8).
 *
 * Sunucu tek karar mercii (`QUESTS_ENABLED` + tanım `active`). `home`:
 *   · `undefined` — henüz okunmadı ya da okunamadı (iOS `home == nil`)
 *   · `available:false` — sistem kapalı (dark-launch)
 * İkisi de KAPALI sayılır (`gorevlerAcik`): Activity şeridi sıfır iz, SK
 * çekmecesinin DAILY QUESTS satırı dürüst KAPALI kök (iOS `SKKapiDurumu`:
 * "okunmamış da kapalı — karanlık tarafta güvenli yön"). Tek kaynak bu dosya.
 *
 * Okuma hatası mevcut `home`u EZMEZ (iOS: `sink` hatayı sessiz düşürür, son
 * okunan kalır); hiç okunmadıysa `undefined` kalır — sıfır/boş uydurulmaz.
 */
import i18next from 'i18next';
import { create } from 'zustand';
import { questHomeOku, questTopla, type QuestHome } from '../services/quest/quest.service';
import { SheetAPI } from './sheetStore';
import { queryClient } from '../providers/QueryProvider';
import { fx } from '../sk/fx/fx';

/** iOS `SKRayKoku.dailyQuestsCipasi` — Activity'deki şeridin çıpası. */
export const QUEST_CIPASI = 'quests';
/** iOS `fetchIfStale` eşiği (sn). */
export const QUEST_BAYATLIK_MS = 60_000;
/** iOS satır-içi claim kutlaması süresi. */
export const QUEST_KUTLAMA_MS = 1_600;

/** Sunucu görevleri AÇTI mı — okunmamış (`undefined`) da kapalı (iOS KARAR 61). */
export const gorevlerAcik = (home: QuestHome | undefined): boolean => home?.available === true;

/** KARAR 53 (d) — yalnız açık `false` (iOS `QuestHomeData.baglamaGerekli`). */
export const baglamaGerekli = (home: QuestHome | undefined): boolean => home?.rewardEligible === false;

type QuestDurumu = {
  home: QuestHome | undefined;
  claimingCode: string | undefined;
  justClaimedCode: string | undefined;
  /** KARAR 36 bağlama sheet'i (iOS `.presentAccountLink`, kaynak "quests"). */
  hesapBaglaAcik: boolean;
  sonOkuma: number | undefined;
  fetchIfStale: () => void;
  fetch: () => Promise<void>;
  claim: (code: string) => Promise<void>;
  hesapBaglaAc: () => void;
  hesapBaglaKapat: () => void;
};

const bildir = (title: string, message: string) =>
  SheetAPI.open('notice', { title, message, autoDismissMs: 4000 }, { allowBackdropClose: true });

/** iOS `.gameActionPerformed` → cüzdan/envanter yeniden okunur (altın ödülü yansısın). */
const cuzdaniBayatlat = () => {
  queryClient.invalidateQueries({ queryKey: ['wallet'] });
  queryClient.invalidateQueries({ queryKey: ['user-items'] });
};

let okumaSirasi = 0;

export const useQuestDurumu = create<QuestDurumu>((set, get) => ({
  home: undefined,
  claimingCode: undefined,
  justClaimedCode: undefined,
  hesapBaglaAcik: false,
  sonOkuma: undefined,

  fetchIfStale: () => {
    const son = get().sonOkuma;
    if (son !== undefined && Date.now() - son < QUEST_BAYATLIK_MS) return;
    get().fetch().catch(() => undefined);
  },

  fetch: async () => {
    set({ sonOkuma: Date.now() });
    const sira = ++okumaSirasi;
    const r = await questHomeOku();
    // Geç dönen eski yanıt yenisini ezmez.
    if (sira !== okumaSirasi) return;
    // Sessiz düş — görevler kritik yol değil; son okunan (ya da hiç) kalır.
    if (r.tur === 'tamam') set({ home: r.veri });
  },

  claim: async code => {
    if (get().claimingCode !== undefined) return;
    set({ claimingCode: code });
    const r = await questTopla(code);
    set({ claimingCode: undefined });
    if (r.tur === 'hata') {
      // İŞLEV #3 — sessiz yutma yerine dürüst degraded sinyal (iOS `.error` + `.warning`).
      fx.his('medium');
      if (r.hata.durum === 403 && r.hata.kod === 'ACCOUNT_LINK_REQUIRED') {
        bildir(i18next.t('guest.claim.gateTitle'), i18next.t('errors.backend.accountLinkRequired'));
        set({ hesapBaglaAcik: true });
        return;
      }
      bildir(i18next.t('quest.claim.failTitle'), i18next.t('quest.claim.failBody'));
      return;
    }
    if (r.veri.claimed) {
      fx.his('success');
      set({ justClaimedCode: code });
      setTimeout(() => {
        if (get().justClaimedCode === code) set({ justClaimedCode: undefined });
      }, QUEST_KUTLAMA_MS);
    }
    // Durumu tazele (claimed işareti + cüzdan yansıması).
    get().fetch().catch(() => undefined);
    cuzdaniBayatlat();
  },

  hesapBaglaAc: () => set({ hesapBaglaAcik: true }),
  hesapBaglaKapat: () => set({ hesapBaglaAcik: false }),
}));
