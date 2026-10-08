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
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18next from 'i18next';
import { create } from 'zustand';
import { questHomeOku, questTopla, type QuestEntry, type QuestHome } from '../services/quest/quest.service';
import { SheetAPI } from './sheetStore';
import { queryClient } from '../providers/QueryProvider';
import { useAuthStore } from './authStore';
import { fx } from '../sk/fx/fx';
import { hesapAnahtari, KIMLIK_TEMPEST, useTorenKuyrugu } from '../sk/ekranlar/ilerleme/durum';

/** iOS `SKRayKoku.dailyQuestsCipasi` — Activity'deki şeridin çıpası. */
export const QUEST_CIPASI = 'quests';
/** iOS `fetchIfStale` eşiği (sn). */
export const QUEST_BAYATLIK_MS = 60_000;
/** iOS satır-içi claim kutlaması süresi. */
export const QUEST_KUTLAMA_MS = 1_600;

/**
 * PANO TEMİZLENDİ — iOS `maybeCelebrateBoardCleared(claimedCode:)` kararı:
 * son okunan pano boş değil ve bu claim'i de sayınca HEPSİ claimed. Girdi yalnız
 * sunucunun pano cevabı + claim cevabı (`claimed:true`); yerel tahmin yok.
 */
export const panoTemizlendiMi = (quests: QuestEntry[] | undefined, claimedCode: string): boolean =>
  !!quests && quests.length > 0 && quests.every(q => q.code === claimedCode || q.claimed);

/**
 * Panonun GÜNÜ — sunucunun `dayKey`i, yoksa `serverNow`un UTC günü. iOS cihaz
 * saatinin UTC gününü kullanır; RN yerel saati tahmin etmez: ikisi de yoksa tören yok.
 */
export const panoGunu = (home: QuestHome | undefined): string | undefined => {
  const gun = /^\d{4}-\d{2}-\d{2}$/;
  if (home?.dayKey && gun.test(home.dayKey)) return home.dayKey;
  const on = home?.serverNow?.slice(0, 10);
  return on && gun.test(on) && /^\d{4}-\d{2}-\d{2}T/.test(home?.serverNow ?? '') ? on : undefined;
};

/** iOS `UserDefaults` anahtarı (`HesapKapsami` › HESAP kapsamı → `hk.<uid>.`). */
const PANO_GUNU_ANAHTARI = 'questDailyClearedDay';

/**
 * Günde BİR şölen — mevcut tören host'u yeniden kullanılır (iOS `.achievementUnlocked`).
 * Kimlik kuşanma RN'de yok → iOS `.none` dalı: nötr mühür, tempest rengi, taş değil.
 * Satır-içi kutlama (1,6 sn) söndükten sonra host'a: iOS `+ 1.7`.
 */
const panoToreni = async (home: QuestHome | undefined) => {
  const gun = panoGunu(home);
  const anahtar = hesapAnahtari(useAuthStore.getState().user?.uid, PANO_GUNU_ANAHTARI);
  if (!gun || !anahtar) return;
  try {
    if ((await AsyncStorage.getItem(anahtar)) === gun) return;
    await AsyncStorage.setItem(anahtar, gun);
  } catch {
    return;
  }
  setTimeout(() => {
    useTorenKuyrugu.getState().ekle({
      id: `daily-ops-cleared-${gun}`,
      ust: i18next.t('quest.cer.header'),
      baslik: i18next.t('quest.dailyOpsCleared'),
      aciklama: i18next.t('quest.cer.voice.none'),
      glif: 'checkmark.seal.fill',
      renk: { hex: KIMLIK_TEMPEST },
      kilometreTasi: false,
    });
  }, 1700);
};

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
      fx.eylem('error', 'uyari');
      if (r.hata.durum === 403 && r.hata.kod === 'ACCOUNT_LINK_REQUIRED') {
        bildir(i18next.t('guest.claim.gateTitle'), i18next.t('errors.backend.accountLinkRequired'));
        set({ hesapBaglaAcik: true });
        return;
      }
      bildir(i18next.t('quest.claim.failTitle'), i18next.t('quest.claim.failBody'));
      return;
    }
    if (r.veri.claimed) {
      // iOS `playEnhanced(.success, haptic: .successPop)` (SFX ailesi).
      fx.sistem('success', 'success');
      set({ justClaimedCode: code });
      setTimeout(() => {
        if (get().justClaimedCode === code) set({ justClaimedCode: undefined });
      }, QUEST_KUTLAMA_MS);
      // Karar yeniden okumadan ÖNCE, son okunan panoyla (iOS `home?.quests`).
      const home = get().home;
      if (panoTemizlendiMi(home?.quests, code)) panoToreni(home).catch(() => undefined);
    }
    // Durumu tazele (claimed işareti + cüzdan yansıması).
    get().fetch().catch(() => undefined);
    cuzdaniBayatlat();
  },

  hesapBaglaAc: () => set({ hesapBaglaAcik: true }),
  hesapBaglaKapat: () => set({ hesapBaglaAcik: false }),
}));
