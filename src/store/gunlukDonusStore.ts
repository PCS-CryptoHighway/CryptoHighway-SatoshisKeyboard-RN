/**
 * DAILY RETURN durumu — iOS 4189979e `DailyReturnViewModel.shared` aynası (Blok 100, dilim a).
 *
 * Paylaşımlı: Activity kartı ve sahne aynı durumu okur (çift okuma yok). Sunucu tek
 * otorite (`home.available`); istemcide bayrak kapısı yok. `home`:
 *   · `undefined` — henüz okunmadı ya da okunamadı (iOS `home == nil`) → kart sıfır iz
 *   · `available:false` — sistem kapalı (dark-launch) → kart sıfır iz
 * Okuma hatası mevcut `home`u EZMEZ (iOS `sink` hatayı sessiz düşürür).
 *
 * (a) dilimi: okuma · sunum isteği · toplama (+ iOS tören merdiveni) · KARAR 53 bağlama
 * yolu. (b) dilimi: otomatik açılış kapıları (disclaimer > coachmark > dönüş, Omegatsu),
 * sayaç (`serverOffset`), dönüş defteri, taç, hatırlatıcı bildirim, altın patlaması.
 */
import i18next from 'i18next';
import { create } from 'zustand';
import {
  donusToplanabilir,
  gunlukDonusEvOku,
  gunlukDonusTopla,
  type GunlukDonusEv,
  type GunlukDonusHatasi,
  type GunlukDonusTahsil,
} from '../services/gunlukDonus/gunlukDonus.service';
import { queryClient } from '../providers/QueryProvider';
import { toAppError } from '../utils/error';
import { fx } from '../sk/fx/fx';

/** iOS `fetchIfStale` eşiği (sn). */
export const DONUS_BAYATLIK_MS = 60_000;

/**
 * iOS `ErrorMapper.toAppError(error).localizedDescription` sırası: tablo konuşuyorsa
 * tablo (oyuncunun dilinde), konuşmuyorsa sunucunun mesajı, o da yoksa anahtar.
 */
export const donusHataMetni = (h: GunlukDonusHatasi): string => {
  const cevir = (anahtar: string, yedek?: string) =>
    i18next.exists?.(anahtar) ? i18next.t(anahtar) : yedek && yedek.length > 0 ? yedek : anahtar;
  if (h.durum === undefined) return h.mesaj === 'decode' ? cevir('errors.backend.unknown') : cevir('errors.auth.network', h.mesaj);
  return cevir(toAppError({ status: h.durum, code: h.kod, message: h.mesaj }).key, h.mesaj);
};

/** iOS `.gameActionPerformed` → cüzdan/envanter yeniden okunur (sahne kapanışında). */
const cuzdaniBayatlat = () => {
  queryClient.invalidateQueries({ queryKey: ['wallet'] });
  queryClient.invalidateQueries({ queryKey: ['user-items'] });
};

/**
 * iOS `playClaimCeremony(day:milestone:)` — temel ses her toplamada (kuşanılan doktrin
 * sting'i; RN'de kuşanma yok → iOS `.none` dalı `.win`) + kilometre taşı kademesi.
 */
const toren = (day: number, milestone: boolean) => {
  fx.eylem('win', 'success');
  if (!milestone) return;
  switch (day) {
    case 28:
      setTimeout(() => fx.eylem('equipPrimal', 'heavy'), 200);
      setTimeout(() => fx.his('success'), 550);
      setTimeout(() => fx.his('heavy'), 850);
      break;
    case 21:
      setTimeout(() => fx.eylem('equipAncient', 'heavy'), 180);
      break;
    default: // 7, 14
      setTimeout(() => fx.eylem('equipParagon', 'medium'), 150);
  }
};

/** iOS `apply(claimResult:)` — tahsil cevabı otoritedir; ev yerinde güncellenir. */
const uygula = (home: GunlukDonusEv | undefined, r: GunlukDonusTahsil): GunlukDonusEv | undefined => {
  if (!home) return home;
  return {
    available: home.available,
    serverNow: r.serverNow,
    today: {
      dateKey: home.today?.dateKey ?? '',
      cycleDay: r.day,
      claimable: false,
      claimed: true,
      nextClaimAt: r.nextClaimAt,
      ...(home.today?.rewardEligible !== undefined ? { rewardEligible: home.today.rewardEligible } : {}),
    },
    streak: r.streak,
    ...(home.track ? { track: home.track.map(t => (t.day === r.day ? { ...t, state: 'claimed' } : t)) } : {}),
  };
};

type GunlukDonusDurumu = {
  home: GunlukDonusEv | undefined;
  sahneAcik: boolean;
  tahsilEdiliyor: boolean;
  hataMesaji: string | undefined;
  /** Sahne-içi tek atış kutlama hedefi (b dilimi okur). */
  justClaimedDay: number | undefined;
  /** KARAR 36 bağlama sheet'i (iOS `.presentAccountLink`, kaynak "daily_return"). */
  hesapBaglaAcik: boolean;
  sonOkuma: number | undefined;
  fetchIfStale: () => void;
  fetch: () => Promise<void>;
  sunumIste: (kaynak: string) => void;
  sahneyiKapat: () => void;
  claim: () => Promise<void>;
  hesapBaglaAc: () => void;
  hesapBaglaKapat: () => void;
};

let okumaSirasi = 0;

export const useGunlukDonus = create<GunlukDonusDurumu>((set, get) => ({
  home: undefined,
  sahneAcik: false,
  tahsilEdiliyor: false,
  hataMesaji: undefined,
  justClaimedDay: undefined,
  hesapBaglaAcik: false,
  sonOkuma: undefined,

  fetchIfStale: () => {
    const son = get().sonOkuma;
    if (son !== undefined && Date.now() - son < DONUS_BAYATLIK_MS) return;
    get().fetch().catch(() => undefined);
  },

  fetch: async () => {
    set({ sonOkuma: Date.now() });
    const sira = ++okumaSirasi;
    const r = await gunlukDonusEvOku();
    // Geç dönen eski yanıt yenisini ezmez.
    if (sira !== okumaSirasi) return;
    // Sessiz düş — Daily Return kritik yol değil; son okunan (ya da hiç) kalır.
    if (r.tur === 'tamam') set({ home: r.veri });
  },

  // iOS `requestPresentation(source:)` — available kapılı; (a)'da tek kaynak kart
  // (iOS kaynağı analitiğe yazar; RN'de analitik yok).
  sunumIste: _kaynak => {
    const home = get().home;
    if (!home?.available || get().sahneAcik) return;
    set({ sahneAcik: true, hataMesaji: undefined });
    fx.eylem('login', 'light');
  },

  sahneyiKapat: () => {
    if (!get().sahneAcik) return;
    set({ sahneAcik: false, justClaimedDay: undefined });
    fx.his('light');
    cuzdaniBayatlat();
  },

  claim: async () => {
    if (get().tahsilEdiliyor || !donusToplanabilir(get().home?.today)) return;
    set({ tahsilEdiliyor: true, hataMesaji: undefined });
    const r = await gunlukDonusTopla();
    set({ tahsilEdiliyor: false });
    if (r.tur === 'hata') {
      set({ hataMesaji: donusHataMetni(r.hata) });
      fx.eylem('error', 'uyari');
      // Misafir köprüsü — kapı bağlama sayfasına İLERLETİR.
      if (r.hata.durum === 403 && r.hata.kod === 'ACCOUNT_LINK_REQUIRED') set({ hesapBaglaAcik: true });
      return;
    }
    if (r.veri.claimed) {
      set({ justClaimedDay: r.veri.day });
      toren(r.veri.day, r.veri.milestone);
    } else {
      // alreadyClaimed — yarış/yeniden deneme; hata değil, sessiz nötr onay.
      fx.eylem('step', 'light');
    }
    set({ home: uygula(get().home, r.veri) });
  },

  hesapBaglaAc: () => set({ hesapBaglaAcik: true }),
  hesapBaglaKapat: () => set({ hesapBaglaAcik: false }),
}));
