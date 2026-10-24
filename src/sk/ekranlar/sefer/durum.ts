/**
 * SEFER + HUNT durum tutucuları (A-22) — iOS `SeferViewModel` /
 * `HuntViewModel`in zustand karşılığı (iOS'ta da tekil `shared`).
 *
 * ═══ HÜKÜM SUNUCUNUN ══════════════════════════════════════════════════════
 * Burada hiçbir şey yeniden hesaplanmaz; istemci hesaplarsa iki gerçek doğar.
 *
 * ═══ İYİMSER YAZIM YOK ════════════════════════════════════════════════════
 * Gönder · topla · bildir · bırak sonrası durum SUNUCUDAN yeniden okunur.
 * Yerelde "alındı/işaretlendi" yazmak, sunucu reddetse bile ekranda başarı
 * gösterirdi.
 *
 * ═══ SESSİZ DÜŞÜŞ YOK ═════════════════════════════════════════════════════
 * Okuma düşerse "hiç sefer/hedef yok" DENMEZ: hata metni yazılır, eski
 * durum (varsa) yerinde kalır (iOS aynı).
 *
 * ═══ 60 SN PENCERESİ ══════════════════════════════════════════════════════
 * `okuIfStale` kardeş defterlerin kapısı — fırtına üretmez. iOS'tan bir fark,
 * bilerek: hesap değişince pencere beklenmez (başka hesabın seferi bir dakika
 * bile ekranda kalmaz).
 */
import i18next from 'i18next';
import { create } from 'zustand';
import { useAuthStore } from '../../../store/authStore';
import { toAppError } from '../../../utils/error';
import { skT } from '../../kabuk/dil';
import { t as seferT } from './dil';
import {
  huntBildir,
  huntBirak,
  huntDurumuOku,
  seferDurumuOku,
  seferGonder,
  seferKalibrasyonYatir,
  seferTopla,
  type SeferHatasi,
} from './servis';
import type { HuntBildirimi, HuntDurumu, SeferDurumu, SeferToplamaSonucu } from './tipler';

export const TAZELIK_MS = 60_000;

/**
 * iOS `AppError.localizedMessage` sırası: tablo konuşuyorsa tablo (oyuncunun
 * dilinde), konuşmuyorsa sunucunun mesajı, o da yoksa anahtar. Anahtar RN'nin
 * kendi eşlemesinden (`toAppError`); cevapsız istek iOS gibi ağ anahtarına.
 */
export const hataMetni = (h: SeferHatasi): string => {
  const cevir = (anahtar: string, yedek?: string) =>
    i18next.exists?.(anahtar) ? i18next.t(anahtar) : yedek && yedek.length > 0 ? yedek : anahtar;
  switch (h.tur) {
    case 'ag':
      return cevir('errors.auth.network', h.message);
    case 'cozum':
      return cevir('errors.backend.unknown');
    case 'sunucu': {
      const e = toAppError({ status: h.status, code: h.code, message: h.message });
      return cevir(e.key, h.message);
    }
  }
};

/**
 * Server `sefer.kalibrasyon.ts` kodları ADIYLA (iOS `SeferViewModel.kalibrasyonHatasi`).
 * Kapalı bayrak, aynı bayrağın her yüzeyindeki sözle konuşur (`sk.m3.durum.kapali`,
 * KARAR 57 + onay 69 D-2); bakiye ve öteki hatalar ortak yoldan (`hataMetni`).
 */
export const kalibrasyonHatasi = (h: SeferHatasi): string => {
  if (h.tur === 'sunucu') {
    if (h.status === 404 && h.code === 'SEFER_KALIBRASYON_KAPALI') return skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    if (h.status === 409 && h.code === 'SEFER_KALIBRASYON_PENCERE_ACIK') return seferT('sefer.calibration.error.windowOpen');
    if (h.status === 409 && h.code === 'SEFER_KALIBRASYON_TAVAN') return seferT('sefer.calibration.error.top');
  }
  return hataMetni(h);
};

/**
 * Server `sefer.service.ts` nesne kodları ADIYLA (KARAR 125; iOS 55db974d
 * `SeferViewModel.gonderHatasi`): söz sunucunun `SEFER_METINLERI` baytı, `sefer/dil`den.
 */
export const gonderHatasi = (h: SeferHatasi): string => {
  if (h.tur === 'sunucu' && h.status === 422) {
    if (h.code === 'SEFER_TUKETILIR') return seferT('sefer.reject.spent');
    if (h.code === 'SEFER_TECHIZAT_DEGIL') return seferT('sefer.reject.notGear');
  }
  return hataMetni(h);
};

const simdikiUid = (): string | null => useAuthStore.getState().user?.uid ?? null;

// ── Sefer ────────────────────────────────────────────────────────────────

type SeferDurumDeposu = {
  durum: SeferDurumu | null;
  yukleniyor: boolean;
  /** Şu an toplanmakta olan seferin kimliği — çift dokunuşu kapatır. */
  toplanan: string | null;
  /** Şu an yollanmakta olan parçanın kimliği. */
  yollanan: string | null;
  /** Az önce DÖNEN sefer; tören tetiği bunu okur, sonra temizler. */
  sonDonen: SeferToplamaSonucu | null;
  /** Kalibrasyon yatırımı uçuşta — çift dokunuşu kapatır (bedel iadesiz). */
  kalibrasyonIsleniyor: boolean;
  /** Kalibrasyon hatası — merdiven kartının içinde çizilir (hata yerinde). */
  kalibrasyonHatasi: string | null;
  /**
   * Sunucunun bu oturumda MÜHÜRLEDİĞİ yeni basamak — `rungUp` satırı bunu okur.
   * İstemci basamağı ilerletmez; yalnız iki okuma arasındaki farkı söyler.
   */
  yukselenBasamak: number | null;
  hataMesaji: string | null;
  sonOkuma: number | null;
  okunanUid: string | null;
  okuIfStale: (simdi?: number) => void;
  oku: () => Promise<void>;
  gonder: (userItemId: string, saat: number) => Promise<void>;
  topla: (seferId: string) => Promise<void>;
  kalibrasyonYatir: () => Promise<void>;
  sonDoneniTemizle: () => void;
};

const SEFER_BOS = {
  durum: null,
  yukleniyor: false,
  toplanan: null,
  yollanan: null,
  sonDonen: null,
  kalibrasyonIsleniyor: false,
  kalibrasyonHatasi: null,
  yukselenBasamak: null,
  hataMesaji: null,
  sonOkuma: null,
  okunanUid: null,
};

export const useSeferDurumu = create<SeferDurumDeposu>((set, get) => ({
  ...SEFER_BOS,

  okuIfStale: (simdi = Date.now()) => {
    const { sonOkuma, okunanUid } = get();
    const uid = simdikiUid();
    if (uid !== okunanUid) set({ ...SEFER_BOS });
    else if (sonOkuma !== null && simdi - sonOkuma < TAZELIK_MS) return;
    get().oku();
  },

  oku: async () => {
    set({ sonOkuma: Date.now(), okunanUid: simdikiUid(), yukleniyor: true });
    const s = await seferDurumuOku();
    if (s.hata) {
      set({ yukleniyor: false, hataMesaji: hataMetni(s.hata) });
      return;
    }
    const once = get().durum?.kalibrasyon?.basamak;
    const simdi = s.veri.kalibrasyon?.basamak;
    if (once !== undefined && simdi !== undefined && simdi > once) set({ yukselenBasamak: simdi });
    set({ yukleniyor: false, durum: s.veri });
  },

  gonder: async (userItemId, saat) => {
    if (get().yollanan !== null) return;
    set({ yollanan: userItemId, hataMesaji: null });
    const s = await seferGonder(userItemId, saat);
    set({ yollanan: null });
    if (s.hata) {
      set({ hataMesaji: gonderHatasi(s.hata) });
      return;
    }
    set({ sonOkuma: null });
    await get().oku();
  },

  topla: async seferId => {
    if (get().toplanan !== null) return;
    set({ toplanan: seferId, hataMesaji: null });
    const s = await seferTopla(seferId);
    set({ toplanan: null });
    if (s.hata) {
      set({ hataMesaji: hataMetni(s.hata) });
      return;
    }
    // `tekrar` → ödeme zaten yapılmıştı: TÖREN YOK.
    if (s.veri.toplandi && !s.veri.tekrar) set({ sonDonen: s.veri });
    set({ sonOkuma: null });
    await get().oku();
  },

  kalibrasyonYatir: async () => {
    if (get().kalibrasyonIsleniyor) return;
    set({ kalibrasyonIsleniyor: true, kalibrasyonHatasi: null });
    const s = await seferKalibrasyonYatir();
    set({ kalibrasyonIsleniyor: false });
    // Ret de bir durum bilgisidir (pencere zaten açık / tavan): her iki yolda yeniden oku.
    if (s.hata) set({ kalibrasyonHatasi: kalibrasyonHatasi(s.hata) });
    set({ sonOkuma: null });
    await get().oku();
  },

  sonDoneniTemizle: () => set({ sonDonen: null }),
}));

// ── Hunt ─────────────────────────────────────────────────────────────────

type HuntDurumDeposu = {
  durum: HuntDurumu | null;
  yukleniyor: boolean;
  /** Şu an yazılmakta olan slot — çift dokunuşu kapatır. */
  yazilan: number | null;
  hataMesaji: string | null;
  sonOkuma: number | null;
  okunanUid: string | null;
  okuIfStale: (simdi?: number) => void;
  oku: () => Promise<void>;
  /** Hedef bildir — Inventory / satın alma sayfası çağırır (iOS aynı; bu ekran değil). */
  bildir: (b: HuntBildirimi) => Promise<void>;
  birak: (slot: number) => Promise<void>;
};

const HUNT_BOS = {
  durum: null,
  yukleniyor: false,
  yazilan: null,
  hataMesaji: null,
  sonOkuma: null,
  okunanUid: null,
};

export const useHuntDurumu = create<HuntDurumDeposu>((set, get) => ({
  ...HUNT_BOS,

  okuIfStale: (simdi = Date.now()) => {
    const { sonOkuma, okunanUid } = get();
    const uid = simdikiUid();
    if (uid !== okunanUid) set({ ...HUNT_BOS });
    else if (sonOkuma !== null && simdi - sonOkuma < TAZELIK_MS) return;
    get().oku();
  },

  oku: async () => {
    set({ sonOkuma: Date.now(), okunanUid: simdikiUid(), yukleniyor: true });
    const s = await huntDurumuOku();
    if (s.hata) set({ yukleniyor: false, hataMesaji: hataMetni(s.hata) });
    // iOS Hunt: başarılı okuma eski hatayı siler.
    else set({ yukleniyor: false, durum: s.veri, hataMesaji: null });
  },

  bildir: async b => {
    if (get().yazilan !== null) return;
    set({ yazilan: b.slot });
    const s = await huntBildir(b);
    set({ yazilan: null });
    if (s.hata) {
      set({ hataMesaji: hataMetni(s.hata) });
      return;
    }
    set({ sonOkuma: null });
    await get().oku();
  },

  birak: async slot => {
    if (get().yazilan !== null) return;
    set({ yazilan: slot });
    const s = await huntBirak(slot);
    set({ yazilan: null });
    if (s.hata) {
      set({ hataMesaji: hataMetni(s.hata) });
      return;
    }
    set({ sonOkuma: null });
    await get().oku();
  },
}));
